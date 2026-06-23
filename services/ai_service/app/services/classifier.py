import logging
import asyncio
from typing import Dict

from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate

from ai_service.app.core.config import GOOGLE_API_KEY, MODEL_NAME
from ai_service.app.schemas.schemas import ClassificationResult

logger = logging.getLogger(__name__)


class ClassifierService:
    def __init__(self):
        self.llm = ChatGoogleGenerativeAI(
            google_api_key=GOOGLE_API_KEY,
            model=MODEL_NAME,
            temperature=0.0
        ).with_structured_output(ClassificationResult)

        self.prompt = ChatPromptTemplate.from_messages([
            (
                "system",
                "Classify the ticket into request_type: [IT, HR, Facilities] "
                "and priority: [High, Medium, Low]. Output must match the schema."
            ),
            ("human", "Subject: {subject}\nDescription: {description}")
        ])
        self.chain = self.prompt | self.llm

    def classify(self, subject: str, description: str):
        """
        Call the LLM to classify the ticket. Raises on failure - the job queue will retry.
        """
        try:
            result = asyncio.run(
                self.chain.ainvoke({"subject": subject, "description": description})
            )
            return {"request_type": result.request_type, "priority": result.priority} # type: ignore
        except Exception as e:
            logger.error(f"LLM classification failed: {e}")
            raise




_classifier_service = None


def get_classifier_service() -> ClassifierService:
    global _classifier_service
    if _classifier_service is None:
        _classifier_service = ClassifierService()
    return _classifier_service