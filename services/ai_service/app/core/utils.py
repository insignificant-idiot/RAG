import random
import time

def calculate_retry_delay(retry_count: int, max_delay: int = 3600, jitter: bool = True) -> int:
    """Exponential backoff with optional jitter."""
    delay = min(2 ** retry_count, max_delay)
    if jitter:
        # Add ±20% jitter
        delay = int(delay * (1 + random.uniform(-0.2, 0.2)))
    return max(1, delay)

def current_timestamp() -> int:
    """Return current Unix timestamp."""
    return int(time.time())
