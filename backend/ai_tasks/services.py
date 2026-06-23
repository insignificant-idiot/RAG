import logging
import requests
from requests.exceptions import HTTPError
from django.conf import settings

logger = logging.getLogger(__name__)
AI_URL = settings.AI_URL


class AIClient:
    @staticmethod
    def _request(method, endpoint, json=None, data=None, files=None, timeout=5):
        url = f"{AI_URL}{endpoint}"
        try:
            response = requests.request(method, url, json=json, data=data, files=files, timeout=timeout)
            response.raise_for_status()
            return response.json()
        except Exception as e:
            logger.error(f"Request to {endpoint} failed: {e}")
            raise

    @staticmethod
    def health_check():
        try:
            AIClient._request("GET", "/health", timeout=2)
            return True
        except Exception:
            return False

    @staticmethod
    def ask_question(query: str, session_id: str) -> str:
        try:
            result = AIClient._request("POST", "/rag/ask", json={"query": query, "session_id": session_id}, timeout=30)
            return result.get("answer", "No answer received.")
        except Exception as e:
            logger.error(f"RAG request failed: {e}")
            return "Error: unable to get response from AI service."

    @staticmethod
    def delete_kb_document(document_id: int):
        try:
            AIClient._request("DELETE", f"/kb/{document_id}")
        except HTTPError as e:
            if e.response.status_code == 404: # type: ignore
                logger.info(f"KB document {document_id} not found in vector store - skipping delete.")
            else:
                logger.error(f"Delete KB document failed: {e}")
                raise
        except Exception as e:
            logger.error(f"Unexpected error deleting KB document {document_id}: {e}")
            raise

    @staticmethod
    def delete_faq(faq_id: int):
        try:
            AIClient._request("DELETE", f"/faq/{faq_id}")
        except HTTPError as e:
            if e.response.status_code == 404: # type: ignore
                logger.info(f"FAQ {faq_id} not found in vector store - skipping delete.")
            else:
                logger.error(f"Delete FAQ failed: {e}")
                raise
        except Exception as e:
            logger.error(f"Unexpected error deleting FAQ {faq_id}: {e}")
            raise