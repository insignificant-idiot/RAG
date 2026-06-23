from fastapi import APIRouter, HTTPException
import logging

from ai_service.app.services.vector_store import VectorStore
from ai_service.app.core.config import KB_COLLECTION_NAME, FAQ_COLLECTION_NAME

router = APIRouter()
logger = logging.getLogger(__name__)


@router.delete("/kb/{document_id}")
def delete_kb_document(document_id: int):
    store = VectorStore(KB_COLLECTION_NAME)
    result = store.get(where={"document_id": document_id})
    if not result.get("ids"):
        raise HTTPException(status_code=404, detail="Document not found")
    store.delete(where={"document_id": document_id})
    return {"status": "deleted", "document_id": document_id}


@router.delete("/faq/{faq_id}")
def delete_faq(faq_id: int):
    store = VectorStore(FAQ_COLLECTION_NAME)
    result = store.get(where={"document_id": faq_id})
    if not result.get("ids"):
        raise HTTPException(status_code=404, detail="FAQ not found")
    store.delete(where={"document_id": faq_id})
    return {"status": "deleted", "faq_id": faq_id}