import chromadb
from typing import List, Dict, Any
from ai_service.app.core.config import CHROMA_PATH

class VectorStore:
    """Abstraction over a ChromaDB collection."""
    def __init__(self, collection_name: str):
        self.client = chromadb.PersistentClient(path=CHROMA_PATH)
        self.collection = self.client.get_or_create_collection(
            name=collection_name,
            metadata={"hnsw:space": "cosine"}
        )

    def add(self, ids: List[str], embeddings, metadatas, documents: List[str]) -> None:
        self.collection.upsert(ids=ids, embeddings=embeddings, metadatas=metadatas, documents=documents)

    def query(self, embedding: List[float], n_results: int = 10, include=None):
        if include is None:
            include = ["metadatas", "distances",]
        return self.collection.query(
            query_embeddings=[embedding],
            n_results=n_results,
            include=include # type: ignore
        )

    def delete(self, where: Dict[str, Any]) -> None:
        self.collection.delete(where=where)

    def get(self, where: Dict[str, Any]):
        return self.collection.get(where=where)

    def exists_by_hash(self, content_hash: str) -> bool:
        """Check if any document with this hash exists."""
        result = self.collection.get(where={"content_hash": content_hash})
        return bool(result.get("ids", []))
