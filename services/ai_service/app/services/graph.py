import asyncio
import logging
import sys
from typing import List, TypedDict, Annotated
from langgraph.graph import StateGraph, END
from langgraph.graph.message import add_messages
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage
from ai_service.app.services.rag_retriever import get_retriever
from ai_service.app.core.config import GOOGLE_API_KEY, MODEL_NAME
from ai_service.app.services.checkpointer import get_checkpointer

logger = logging.getLogger(__name__)

class GraphState(TypedDict):
    messages: Annotated[List[BaseMessage], add_messages]
    context: List[dict]

llm = ChatGoogleGenerativeAI(google_api_key=GOOGLE_API_KEY, model=MODEL_NAME, temperature=0)


def retrieve(state: GraphState) -> dict:
    last_msg = state["messages"][-1]
    query = last_msg.content if isinstance(last_msg, HumanMessage) else ""
    docs = get_retriever().retrieve(query) # type: ignore
    return {"context": [{"content": d['content'], "metadata": d['metadata']} for d in docs]}

def generate_answer(state: GraphState) -> dict:
    context_str = "\n\n".join(doc["content"] for doc in state["context"])
    chat_history = "\n".join(f"{msg.type}: {msg.content}"for msg in state["messages"][:-1])
    prompt = f"""You are a strict helpdesk assistant. Answer ONLY using the provided context.
If the answer is not in the context or chat history, say "I don't know".

Context:
{context_str}

Chat history:
{chat_history}

User: {state["messages"][-1].content}
Assistant:"""
    response = llm.invoke(prompt)
    return {"messages": [AIMessage(content=response.content)]}

builder = StateGraph(GraphState)
builder.add_node("retrieve", retrieve)
builder.add_node("generate", generate_answer)
builder.set_entry_point("retrieve")
builder.add_edge("retrieve", "generate")
builder.add_edge("generate", END)
graph = builder.compile()



_lock = asyncio.Lock()
app_with_memory = None

async def initialize_graph():
    global app_with_memory
    if app_with_memory is not None:
        return
    async with _lock:
        if app_with_memory is not None:
            return
        try:
            checkpointer = await get_checkpointer()
            app_with_memory = builder.compile(checkpointer=checkpointer)
        except Exception as e:
            logger.exception("Graph initialization failed")
            raise