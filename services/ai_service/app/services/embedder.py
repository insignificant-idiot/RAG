from pathlib import Path
from langchain_huggingface import HuggingFaceEmbeddings
from typing import List

from ai_service.app.core.config import EMBEDDING_MODEL_NAME

BASE_DIR = Path(__file__).resolve().parents[3]
LOCAL_MODEL_DIR = BASE_DIR / "models" / EMBEDDING_MODEL_NAME.split("/")[-1]

class EmbeddingProvider:
    """Singleton provider for SentenceTransformer embeddings."""
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialize()
        return cls._instance

    def _initialize(self):
        self.embeddings = HuggingFaceEmbeddings(model_name=EMBEDDING_MODEL_NAME, cache_folder=str(LOCAL_MODEL_DIR))

    def embed(self, texts: List[str]) -> List[List[float]]:
        """Return list of embeddings."""
        return self.embeddings.embed_documents(texts)

    def embed_one(self, text: str) -> List[float]:
        return self.embeddings.embed_query(text)

    def as_langchain_embeddings(self):
        """Return a LangChain-compatible embedding function."""
        return self.embeddings