# job_queue/services/task_handlers.py

import logging
import hashlib
import os
from typing import Dict, Any, List

from ai_service.app.services.classifier import get_classifier_service
from ai_service.app.services.embedder import EmbeddingProvider
from ai_service.app.services.vector_store import VectorStore
from ai_service.app.services.parser_service import load_file
from ai_service.app.services.text_processor import chunk_text
from ai_service.app.core.config import KB_COLLECTION_NAME, FAQ_COLLECTION_NAME
from ai_service.job_queue.core.exceptions import RetryableError, PermanentError

logger = logging.getLogger(__name__)
embedding_provider = EmbeddingProvider()


def _index_chunks(store: VectorStore, doc_id: int, source: str, chunks: List[str]) -> int:
    ids, metadatas, documents = [], [], []
    new_chunks = []

    for i, chunk in enumerate(chunks):
        chunk_hash = hashlib.md5(chunk.encode()).hexdigest()
        if store.exists_by_hash(chunk_hash):
            continue
        ids.append(f"{doc_id}_{i}")
        metadatas.append({
            "source": source,
            "document_id": doc_id,
            "content": chunk,
            "content_hash": chunk_hash,
        })
        documents.append(chunk)
        new_chunks.append(chunk)

    if new_chunks:
        embeddings = embedding_provider.embed(new_chunks)
        store.add(ids, embeddings, metadatas, documents)

    return len(ids)


class ClassificationHandler:
    def execute(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        service = get_classifier_service()
        try:
            result = service.classify(
                subject=payload["subject"],
                description=payload["description"]
            )
            if result is None:
                raise RetryableError("Classification returned no result")
            return result
        except Exception as e:
            if isinstance(e, PermanentError):
                raise
            raise RetryableError(f"Classification failed: {e}") from e

    def rollback(self, payload: Dict[str, Any]) -> None:
        pass


class KbIndexHandler:
    def execute(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        store = VectorStore(KB_COLLECTION_NAME)
        file_path = payload.get("file_path")
        doc_id = payload.get("document_id") or payload.get("id")
        if doc_id is None:
            raise PermanentError("Missing document_id in payload")

        try:
            if file_path:
                if not os.path.exists(file_path):
                    raise PermanentError(f"File not found: {file_path}")
                docs = load_file(file_path)
                source = payload["filename"]
                chunks = chunk_text(docs)
                count = _index_chunks(store, doc_id, source, chunks)
                if os.path.exists(file_path):
                    os.remove(file_path)
            else:
                source = payload.get("title", "unknown")
                content = payload.get("content")
                if not content:
                    raise PermanentError("Missing 'content' for kb_index without file")
                chunks = chunk_text([content])
                store.delete(where={"document_id": doc_id})
                count = _index_chunks(store, doc_id, source, chunks)

            return {"status": "completed", "chunks_count": count}

        except Exception as e:
            if isinstance(e, PermanentError):
                raise
            raise RetryableError(f"KB indexing failed: {e}") from e

    def rollback(self, payload: Dict[str, Any]) -> None:
        doc_id = payload.get("document_id") or payload.get("id")
        if doc_id is not None:
            store = VectorStore(KB_COLLECTION_NAME)
            store.delete(where={"document_id": doc_id})
            logger.info(f"Rolled back KB document {doc_id}")


class FaqIndexHandler:
    def execute(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        store = VectorStore(FAQ_COLLECTION_NAME)
        doc_id = payload.get("id")
        if doc_id is None:
            raise PermanentError("Missing id in FAQ payload")
        question = payload.get("question")
        answer = payload.get("answer")
        if not question or not answer:
            raise PermanentError("Missing question or answer in FAQ payload")

        source = question
        content = f"Q: {question}\nA: {answer}"

        try:
            chunks = chunk_text([content])
            store.delete(where={"document_id": doc_id})
            count = _index_chunks(store, doc_id, source, chunks)
            return {"status": "completed", "chunks_count": count}
        except Exception as e:
            store.delete(where={"document_id": doc_id})
            logger.warning(f"FAQ indexing failed for doc {doc_id}, rolled back. Error: {e}")
            if isinstance(e, PermanentError):
                raise
            raise RetryableError(f"FAQ indexing failed: {e}") from e

    def rollback(self, payload: Dict[str, Any]) -> None:
        store = VectorStore(FAQ_COLLECTION_NAME)
        store.delete(where={"document_id": payload["id"]})
        logger.info(f"Rolled back FAQ {payload['id']}")


def get_task_handler(task_type: str):
    if task_type == "classification":
        return ClassificationHandler()
    elif task_type == "kb_index":
        return KbIndexHandler()
    elif task_type == "faq_index":
        return FaqIndexHandler()
    else:
        raise ValueError(f"Unknown task_type: {task_type}")