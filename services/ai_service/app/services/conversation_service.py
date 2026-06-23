import ai_service.app.services.graph as graph
from langchain_core.messages import HumanMessage
import logging

logger = logging.getLogger(__name__)

def sanitize_ai_content(content):
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        texts = [part['text'] for part in content if isinstance(part, dict) and 'text' in part]
        return ' '.join(texts).strip()
    return str(content)

async def ask_question(query: str, session_id: str):
    if graph.app_with_memory is None:
        await graph.initialize_graph()
        if graph.app_with_memory is None:
            raise RuntimeError("Graph failed to initialize")
    config = {"configurable": {"thread_id": session_id}}
    inputs = {"messages": [HumanMessage(content=query)]}
    result = await graph.app_with_memory.ainvoke(inputs, config) # type: ignore
    raw_answer = result["messages"][-1].content
    sanitized = sanitize_ai_content(raw_answer)
    return {'answer': sanitized}