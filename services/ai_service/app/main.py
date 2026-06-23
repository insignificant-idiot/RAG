from fastapi import FastAPI
from contextlib import asynccontextmanager
import multiprocessing
import logging
from ai_service.app.api import rag, jobs, kb_delete
from ai_service.job_queue.core.database import init_db
from ai_service.job_queue.services.job_service import JobService
from ai_service.job_queue.services.webhook_deliverer import WebhookDeliverer
from ai_service.job_queue.core.consumers import ProcessingConsumer, WebhookConsumer, CleanupConsumer
from ai_service.job_queue.core.events import stop_event, new_job_event

logger = logging.getLogger(__name__)

proc_process = None
webhook_process = None
cleanup_process = None
checkpoint_cleanup_process = None


def run_processing_consumer(service, stop_ev, new_job_ev):
    consumer = ProcessingConsumer(service, stop_ev, new_job_ev)
    consumer.run()


def run_webhook_consumer(service, stop_ev):
    consumer = WebhookConsumer(service, stop_ev)
    consumer.run()


def run_cleanup_consumer(stop_ev, interval_hours):
    consumer = CleanupConsumer(stop_ev, interval_hours)
    consumer.run()


@asynccontextmanager
async def lifespan(app: FastAPI):
    global proc_process, webhook_process, cleanup_process, checkpoint_cleanup_process

    init_db()
    deliverer = WebhookDeliverer()
    job_service = JobService(deliverer)

    proc_process = multiprocessing.Process(
        target=run_processing_consumer,
        args=(job_service, stop_event, new_job_event),
        name="ProcessingConsumer"
    )
    webhook_process = multiprocessing.Process(
        target=run_webhook_consumer,
        args=(job_service, stop_event),
        name="WebhookConsumer"
    )
    cleanup_process = multiprocessing.Process(
        target=run_cleanup_consumer,
        args=(stop_event, 24),
        name="CleanupConsumer"
    )

    proc_process.start()
    webhook_process.start()
    cleanup_process.start()
    logger.info("All background consumers started")

    yield

    logger.info("Stopping background consumers...")
    stop_event.set()
    new_job_event.set()
    for p in [proc_process, webhook_process, cleanup_process, checkpoint_cleanup_process]:
        if p and p.is_alive():
            p.join(timeout=10)
    logger.info("All consumers stopped")


app = FastAPI(title="Helpdesk AI Service", lifespan=lifespan)

app.include_router(rag.router, tags=["RAG"])
app.include_router(jobs.router, tags=["Jobs"])
app.include_router(kb_delete.router, tags=["KB_Delete"])


@app.get("/health")
async def health():
    return {"status": "ok"}