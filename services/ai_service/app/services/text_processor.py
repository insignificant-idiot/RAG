import re
import numpy as np
from typing import List, Union, Any
from langchain_text_splitters import RecursiveCharacterTextSplitter
from ai_service.app.core.config import (
    CHUNK_SIZE, CHUNK_OVERLAP,
    USE_SEMANTIC_CHUNKING,
    SEMANTIC_SIMILARITY_THRESHOLD,
    MIN_CHUNK_SIZE
)
from ai_service.app.services.embedder import EmbeddingProvider

embedding_provider = EmbeddingProvider()

def _split_sentences(text: str) -> List[str]:
    """Simple sentence splitter using regex."""
    sentences = re.split(r'(?<=[.!?])\s+', text)
    return [s.strip() for s in sentences if s.strip()]

def _semantic_chunk(text: str) -> List[str]:
    """Chunk text based on semantic similarity between consecutive sentences."""
    sentences = _split_sentences(text)
    if len(sentences) <= 1:
        return sentences

    embeddings = embedding_provider.embed(sentences)

    chunks = []
    current_chunk = [sentences[0]]
    current_emb = [embeddings[0]]

    for i in range(1, len(sentences)):
        prev_emb = embeddings[i-1]
        curr_emb = embeddings[i]
        # Compute cosine similarity
        prev_np = np.array(prev_emb)
        curr_np = np.array(curr_emb)
        sim = np.dot(prev_np, curr_np) / (np.linalg.norm(prev_np) * np.linalg.norm(curr_np) + 1e-8)

        if sim >= SEMANTIC_SIMILARITY_THRESHOLD:
            current_chunk.append(sentences[i])
            current_emb.append(curr_emb)
        else:
            chunk_text = " ".join(current_chunk)
            if len(chunk_text) >= MIN_CHUNK_SIZE:
                chunks.append(chunk_text)
                current_chunk = [sentences[i]]
                current_emb = [curr_emb]
            else:
                current_chunk.append(sentences[i])
                current_emb.append(curr_emb)

    if current_chunk:
        chunks.append(" ".join(current_chunk))
    return chunks



def chunk_text(docs: Union[str, List[str], List[Any]]) -> List[str]:
    """
    Split documents or raw text into chunks.
    If USE_SEMANTIC_CHUNKING is True, uses semantic sentence grouping;
    otherwise falls back to RecursiveCharacterTextSplitter.
    """
    if isinstance(docs, list) and hasattr(docs[0], 'page_content'):
        full_text = "\n\n".join(doc.page_content for doc in docs) # type: ignore
    elif isinstance(docs, str):
        full_text = docs
    else:
        full_text = " ".join(str(d) for d in docs)

    if not full_text:
        return []

    if USE_SEMANTIC_CHUNKING:
        return _semantic_chunk(full_text)
    else:
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=CHUNK_SIZE,
            chunk_overlap=CHUNK_OVERLAP,
            separators=["\n\n", "\n", " ", ""]
        )
        return text_splitter.split_text(full_text)