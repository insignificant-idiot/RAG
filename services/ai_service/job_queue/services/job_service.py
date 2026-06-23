# job_queue/services/job_service.py

import logging
import os
import tempfile
import asyncio
from datetime import datetime, timezone, timedelta
from typing import Dict, Any
from pathlib import Path

from ai_service.job_queue.repositories.job_repository import JobRepository
from ai_service.job_queue.models.job import Job, JobStatus
from ai_service.job_queue.services.task_handlers import get_task_handler
from ai_service.job_queue.services.webhook_deliverer import WebhookDeliverer
from ai_service.app.core.config import MAX_PROCESSING_RETRIES, MAX_WEBHOOK_RETRIES, MAX_RETRY_DELAY, TEMP_UPLOAD_DIR
from ai_service.job_queue.core.database import SessionLocal
from ai_service.app.core.utils import calculate_retry_delay
from ai_service.job_queue.core.exceptions import RetryableError, PermanentError

logger = logging.getLogger(__name__)

class JobService:
    def __init__(self, webhook_deliverer: WebhookDeliverer):
        self.webhook_deliverer = webhook_deliverer

    def submit_job(self, task_id: int, task_type: str, webhook_url: str, payload: Dict[str, Any]) -> int:
        priority = 1 if task_type == "classification" else 2
        job_data = {
            "task_id": task_id,
            "task_type": task_type,
            "priority": priority,
            "webhook_url": webhook_url,
            "payload": payload,
            "status": JobStatus.PENDING,
            "retry_count": 0,
            "webhook_retry_count": 0,
            "next_retry_at": datetime.now(timezone.utc),
        }
        with SessionLocal() as session:
            repo = JobRepository()
            job = repo.create(session, job_data)
            logger.info(f"Created job {job.id} for task {task_id} ({task_type})")
            return job.id

    def submit_upload_job(self, task_id: int, webhook_url: str, file, payload: Dict[str, Any]) -> int:
        temp_dir = Path(TEMP_UPLOAD_DIR)
        temp_dir.mkdir(exist_ok=True)
        suffix = os.path.splitext(file.filename)[1] if file.filename else ""
        fd, path = tempfile.mkstemp(suffix=suffix, prefix="job_upload_", dir=str(temp_dir),)
        os.close(fd)
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp:
            content = file.file.read()
            temp.write(content)
            path = temp.name
        payload["file_path"] = path
        payload["filename"] = file.filename
        return self.submit_job(task_id, "kb_index", webhook_url, payload)

    def process_pending_job(self, job: Job) -> bool:
        """
        Process the job. Returns True if the job reached a final state (COMPLETED or FAILED)
        and is queued for webhook; returns False if it was retried (still PENDING).
        """
        handler = get_task_handler(job.task_type)
        success = False
        result = None
        error = None

        try:
            result = handler.execute(job.payload)
            success = True
        except Exception as e:
            logger.error(f"Job {job.id} processing error: {e}", exc_info=True)
            error = e

        with SessionLocal() as session:
            repo = JobRepository()
            fresh_job = repo.get_by_id(session, job.id)
            if fresh_job is None:
                logger.error(f"Job {job.id} no longer exists, cannot update")
                return False

            if success:
                fresh_job.result = result
                fresh_job.status = JobStatus.COMPLETED
                fresh_job.retry_count = 0
                fresh_job.next_retry_at = datetime.now(timezone.utc)   # ready for webhook
                fresh_job.error_message = None
                repo.update(session, fresh_job)
                logger.info(f"Job {job.id} processed successfully, queued for webhook")
                return True
            else:
                try:
                    handler.rollback(fresh_job.payload)
                except Exception as rb_e:
                    logger.error(f"Rollback failed for job {job.id}: {rb_e}")

                if isinstance(error, RetryableError) and fresh_job.retry_count < MAX_PROCESSING_RETRIES:
                    fresh_job.retry_count += 1
                    fresh_job.status = JobStatus.PENDING
                    delay = calculate_retry_delay(fresh_job.retry_count, MAX_RETRY_DELAY)
                    fresh_job.next_retry_at = datetime.now(timezone.utc) + timedelta(seconds=delay)
                    fresh_job.error_message = str(error)
                    repo.update(session, fresh_job)
                    logger.info(f"Job {job.id} processing retry scheduled in {delay}s (attempt {fresh_job.retry_count})")
                    return False
                else:
                    handler.rollback(fresh_job.payload)
                    fresh_job.status = JobStatus.FAILED
                    fresh_job.error_message = f"Processing failed after {fresh_job.retry_count} retries: {error}"
                    fresh_job.next_retry_at = datetime.now(timezone.utc)  # queue for webhook
                    repo.update(session, fresh_job)
                    logger.warning(f"Job {job.id} permanently failed after processing retries, queued for webhook")
                    return True


    def deliver_webhook(self, job: Job) -> bool:
        """
        Deliver webhook. Returns True if the job reached a final state (DELIVERED or FAILED with no more retries).
        """
        success = asyncio.run(self.webhook_deliverer.send(job))

        with SessionLocal() as session:
            repo = JobRepository()
            fresh_job = repo.get_by_id(session, job.id)
            if fresh_job is None:
                logger.error(f"Job {job.id} no longer exists, cannot update webhook status")
                return False

            if success:
                fresh_job.status = JobStatus.DELIVERED
                fresh_job.error_message = None
                fresh_job.next_retry_at = None
                repo.update(session, fresh_job)
                logger.info(f"Job {job.id} webhook delivered")
                return True
            else:
                fresh_job.webhook_retry_count += 1
                if fresh_job.webhook_retry_count < MAX_WEBHOOK_RETRIES:
                    delay = calculate_retry_delay(fresh_job.webhook_retry_count, MAX_RETRY_DELAY)
                    fresh_job.next_retry_at = datetime.now(timezone.utc) + timedelta(seconds=delay)
                    repo.update(session, fresh_job)
                    logger.info(f"Job {job.id} webhook retry scheduled in {delay}s (attempt {fresh_job.webhook_retry_count})")
                    return False
                else:
                    if fresh_job.status == JobStatus.COMPLETED:
                        handler = get_task_handler(fresh_job.task_type)
                        try:
                            handler.rollback(fresh_job.payload)
                            logger.info(f"Rolled back data for job {job.id} due to webhook exhaustion")
                        except Exception as e:
                            logger.error(f"Rollback failed for job {job.id}: {e}")
                    fresh_job.status = JobStatus.FAILED
                    fresh_job.error_message = f"Webhook delivery failed after {fresh_job.webhook_retry_count} retries"
                    fresh_job.next_retry_at = None
                    repo.update(session, fresh_job)
                    logger.warning(f"Job {job.id} failed after webhook retry exhaustion (data rolled back if applicable)")
                    return True