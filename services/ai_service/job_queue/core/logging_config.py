# app/core/logging_config.py
import logging
from decouple import config

DEFAULT_LOG_LEVEL = "INFO"
DEFAULT_LOG_FORMAT = "%(asctime)s - %(name)s - %(levelname)s - %(message)s"


def setup_logging():
    """Configure root logger from environment variable LOG_LEVEL using python-decouple."""
    
    log_level = str(config("LOG_LEVEL", default=DEFAULT_LOG_LEVEL)).upper()
    level = getattr(logging, log_level, logging.INFO)

    # Remove any existing handlers to avoid duplicate logs
    root = logging.getLogger()
    for handler in root.handlers[:]:
        root.removeHandler(handler)

    # Set root logging level
    root.setLevel(level)

    # Console handler
    console = logging.StreamHandler()
    console.setLevel(level)

    formatter = logging.Formatter(DEFAULT_LOG_FORMAT)
    console.setFormatter(formatter)

    root.addHandler(console)

    # Reduce noise from third-party libraries
    logging.getLogger("httpx").setLevel(logging.WARNING)
    logging.getLogger("chromadb").setLevel(logging.WARNING)

    return logging.getLogger(__name__)