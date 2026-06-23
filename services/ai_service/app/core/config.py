from decouple import config

GOOGLE_API_KEY: str = config("GOOGLE_API_KEY") # type: ignore
MODEL_NAME: str = config("MODEL_NAME", default="gemini-2.5-flash") # type: ignore

EMBEDDING_MODEL_NAME: str = config("EMBEDDING_MODEL_NAME", default="all-MiniLM-L6-v2",) # type: ignore

CHROMA_PATH: str = config("CHROMA_PATH", default="chroma_db") # type: ignore
KB_COLLECTION_NAME: str = config("KB_COLLECTION_NAME", default="kb_docs") # type: ignore
FAQ_COLLECTION_NAME: str = config("FAQ_COLLECTION_NAME", default="faq_docs") # type: ignore

CHUNK_SIZE: int = config("CHUNK_SIZE", default=1000, cast=int)
CHUNK_OVERLAP: int = config("CHUNK_OVERLAP", default=200, cast=int)

RAG_TOP_K = config("RAG_TOP_K", default=10, cast=int)
RAG_FAQ_WEIGHT = config("RAG_FAQ_WEIGHT", default=0.5, cast=float)
RERANK_TOP_N: int = config("RERANK_TOP_N", default=3, cast=int)

USE_SEMANTIC_CHUNKING: bool = config("USE_SEMANTIC_CHUNKING", default=False, cast=bool)
SEMANTIC_SIMILARITY_THRESHOLD: float = config("SEMANTIC_SIMILARITY_THRESHOLD", default=0.7, cast=float)
MIN_CHUNK_SIZE: int = config("MIN_CHUNK_SIZE", default=200, cast=int)

DATABASE_URL: str = config("DATABASE_URL", default="sqlite:///./jobs.db") # type: ignore
MAX_PROCESSING_RETRIES: int = config("MAX_PROCESSING_RETRIES", default=5, cast=int)
MAX_WEBHOOK_RETRIES: int = config("MAX_WEBHOOK_RETRIES", default=100, cast=int)
MAX_RETRY_DELAY: int = config("MAX_RETRY_DELAY", default=3600, cast=int)  # seconds
RETENTION_DAYS: int = config("RETENTION_DAYS", default=7, cast=int)

CHECKPOINT_RETENTION_HOURS: int = config("CHECKPOINT_RETENTION_HOURS", default=168, cast=int)

ORPHAN_FILE_AGE_HOURS: int = config("ORPHAN_FILE_AGE_HOURS", default=1, cast=int)
TEMP_UPLOAD_DIR: str = config("TEMP_UPLOAD_DIR", default="temp_uploads")  # type: ignore