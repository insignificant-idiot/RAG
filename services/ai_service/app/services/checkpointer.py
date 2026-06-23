import asyncio
import time
import logging
import aiosqlite
from pathlib import Path
from langgraph.checkpoint.sqlite.aio import AsyncSqliteSaver

DB_PATH = Path("checkpoints.db")
logger = logging.getLogger(__name__)

_lock = asyncio.Lock()

async def get_checkpointer() -> AsyncSqliteSaver:
    async with _lock:
        if not hasattr(get_checkpointer, "_instance"):
            conn = await aiosqlite.connect(str(DB_PATH))
            saver = AsyncSqliteSaver(conn)
            await saver.setup()
            get_checkpointer._instance = saver
    return get_checkpointer._instance


async def delete_expired_threads_async(ttl_hours: int, batch_size: int = 100) -> int:
    """
    Delete threads whose last activity is older than ttl_hours.
    Uses the stable `threads.updated_at` field and the official `adelete_thread` API.
    Returns total number of threads deleted.
    """
    cutoff_ts = time.time() - (ttl_hours * 3600)
    saver = await get_checkpointer()
    deleted = 0

    async with aiosqlite.connect(str(DB_PATH)) as conn:
        while True:
            cursor = await conn.execute(
                "SELECT id FROM threads WHERE updated_at < ? LIMIT ?",
                (cutoff_ts, batch_size)
            )
            rows = await cursor.fetchall()
            if not rows:
                break

            for (thread_id,) in rows:
                try:
                    await saver.adelete_thread(thread_id)
                    deleted += 1
                    logger.debug(f"Deleted expired thread: {thread_id}")
                except Exception as e:
                    logger.error(f"Failed to delete thread {thread_id}: {e}")
            await conn.commit()

    return deleted


def delete_expired_threads_sync(ttl_hours: int) -> int:
    """Synchronous wrapper for the async cleanup function."""
    return asyncio.run(delete_expired_threads_async(ttl_hours))