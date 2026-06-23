from fastapi import APIRouter, HTTPException
from ai_service.app.schemas.schemas import QuestionRequest
from ai_service.app.services.conversation_service import ask_question

import logging
logger = logging.getLogger(__name__)

router = APIRouter( prefix="/rag", tags=["RAG"])

@router.post("/ask")
async def ask(request: QuestionRequest):
    try:
        return await ask_question(request.query, request.session_id)
    except Exception as e:
        logger.exception("RAG ask failed")
        raise HTTPException(status_code=500, detail=str(e))