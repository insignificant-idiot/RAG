from typing import List, Dict, Any
from ai_service.app.core.config import RAG_TOP_K, RAG_FAQ_WEIGHT
from ai_service.app.services.embedder import EmbeddingProvider
from ai_service.app.services.vector_store import VectorStore
from ai_service.app.core.config import KB_COLLECTION_NAME, FAQ_COLLECTION_NAME

class CompositeRetriever:
    def __init__(self):
        self.embedder = EmbeddingProvider()
        self.kb_store = VectorStore(KB_COLLECTION_NAME)
        self.faq_store = VectorStore(FAQ_COLLECTION_NAME)
        self.top_k = RAG_TOP_K
        self.faq_weight = RAG_FAQ_WEIGHT


    def retrieve(self, query: str) -> List[Dict[str, Any]]:
        emb = self.embedder.embed_one(query)
        kb_results = self.kb_store.query(emb, n_results=self.top_k, include=["metadatas", "distances", "documents"])
        faq_results = self.faq_store.query(emb, n_results=self.top_k, include=["metadatas", "distances", "documents"])

        # Combine and sort by distance (cosine) weighted
        combined = []
        # KB results: distance (cosine), we want smaller distance = better
        for i, (doc, dist, meta) in enumerate(zip(kb_results.get("documents", [[]])[0], kb_results.get("distances", [[]])[0], kb_results.get("metadatas", [[]])[0],)): # type: ignore
            combined.append({
                "content": doc,
                "metadata": meta,
                "score": 1 - dist,
                "source": "kb"
            })
        for i, (doc, dist, meta) in enumerate(zip(faq_results.get("documents", [[]])[0], faq_results.get("distances", [[]])[0], faq_results.get("metadatas", [[]])[0])): # type: ignore
            # Apply weight to FAQ scores
            combined.append({
                "content": doc,
                "metadata": meta,
                "score": (1 - dist) * self.faq_weight,
                "source": "faq"
            })
        # Sort by score descending
        combined.sort(key=lambda x: x["score"], reverse=True)
        return combined[:self.top_k]



def get_retriever():
    return CompositeRetriever()