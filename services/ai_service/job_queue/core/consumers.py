# job_queue/core/consumers.py

import logging
import time
from multiprocessing.synchronize import Event
from datetime import datetime, timezone, timedelta
from abc import ABC, abstractmethod
from typing import Optional
from pathlib import Path

from ai_service.job_queue.models.job import JobStatus
from ai_service.job_queue.repositories.job_repository import JobRepository
from ai_service.job_queue.services.job_service import JobService
from ai_service.job_queue.core.database import SessionLocal
from ai_service.app.core.config import RETENTION_DAYS, CHECKPOINT_RETENTION_HOURS, TEMP_UPLOAD_DIR, ORPHAN_FILE_AGE_HOURS

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class BaseConsumer(ABC):
    def __init__(self, stop_event: Event, poll_interval: int = 5, max_sleep: int = 60):
        self.stop_event = stop_event
        self.poll_interval = poll_interval
        self.max_sleep = max_sleep

    def _calculate_sleep(self, now: datetime) -> int:
        """Return seconds to sleep until the next job is due, capped by max_sleep."""
        with SessionLocal() as session:
            repo = JobRepository()
            earliest = repo.get_earliest_next_retry(session, now)
            if earliest:
                sleep_seconds = (earliest - now).total_seconds()
                sleep_seconds = max(0, min(sleep_seconds, self.max_sleep))
            else:
                sleep_seconds = self.poll_interval
            session.commit()
        return int(sleep_seconds)

    def _wait(self, sleep_seconds: int, event_to_wait: Optional[Event] = None):
        """
        Wait for the given event with a timeout, or for stop_event if no event is given.
        If event_to_wait is new_job_event, clear it after the wait.
        """
        if event_to_wait is not None:
            event_to_wait.wait(timeout=sleep_seconds)
            event_to_wait.clear()
        else:
            self.stop_event.wait(timeout=sleep_seconds)

    @abstractmethod
    def run(self):
        pass


class ProcessingConsumer(BaseConsumer):
    def __init__(self, job_service: JobService, stop_event: Event, new_job_event: Event, poll_interval: int = 5, max_sleep: int = 60):
        super().__init__(stop_event, poll_interval, max_sleep)
        self.job_service = job_service
        self.new_job_event = new_job_event

    def run(self):
        logger.info("ProcessingConsumer process started")
        while not self.stop_event.is_set():
            try:
                with SessionLocal() as session:
                    repo = JobRepository()
                    now = datetime.now(timezone.utc)
                    job = repo.get_pending_job(session, now)
                    if job:
                        job.status = JobStatus.PROCESSING
                        session.commit()
                        self.job_service.process_pending_job(job)
                        continue
                    session.commit()

                sleep_seconds = self._calculate_sleep(datetime.now(timezone.utc))
                self._wait(sleep_seconds, self.new_job_event)

            except Exception as e:
                logger.exception("ProcessingConsumer loop error")
                self.stop_event.wait(timeout=self.poll_interval)
        logger.info("ProcessingConsumer process stopped")


class WebhookConsumer(BaseConsumer):
    def __init__(self, job_service: JobService, stop_event: Event, poll_interval: int = 5, max_sleep: int = 60):
        super().__init__(stop_event, poll_interval, max_sleep)
        self.job_service = job_service

    def run(self):
        logger.info("WebhookConsumer process started")
        while not self.stop_event.is_set():
            try:
                with SessionLocal() as session:
                    repo = JobRepository()
                    now = datetime.now(timezone.utc)
                    jobs = repo.get_jobs_for_webhook(session, now)
                    if jobs:
                        session.commit()
                        for job in jobs:
                            self.job_service.deliver_webhook(job)
                        continue
                    session.commit()

                sleep_seconds = self._calculate_sleep(datetime.now(timezone.utc))
                self._wait(sleep_seconds)

            except Exception as e:
                logger.exception("WebhookConsumer loop error")
                self.stop_event.wait(timeout=self.poll_interval)
        logger.info("WebhookConsumer process stopped")


class CleanupConsumer(BaseConsumer):
    """Runs both job and checkpoint cleanup on a fixed interval."""
    def __init__(self, stop_event: Event, interval_hours: int = 24):
        super().__init__(stop_event, poll_interval=interval_hours * 3600, max_sleep=interval_hours * 3600)
        self.interval_hours = interval_hours

    def run(self):
        from ai_service.job_queue.repositories.job_repository import JobRepository
        from ai_service.app.services.checkpointer import delete_expired_threads_sync

        logger.info("CleanupConsumer process started")
        while not self.stop_event.is_set():
            try:
                cutoff = datetime.now(timezone.utc) - timedelta(days=RETENTION_DAYS)
                with SessionLocal() as session:
                    repo = JobRepository()
                    count = repo.delete_old_jobs(session, cutoff)
                    if count:
                        logger.info(f"Deleted {count} old jobs")

                deleted = delete_expired_threads_sync(CHECKPOINT_RETENTION_HOURS)
                if deleted:
                    logger.info(f"Deleted {deleted} expired threads")
                self._clean_orphaned_temp_files()
            except Exception as e:
                logger.exception("CleanupConsumer error")

            self._wait(self.interval_hours * 3600)
        logger.info("CleanupConsumer process stopped")


    def _clean_orphaned_temp_files(self):
        """Delete temporary files older than ORPHAN_FILE_AGE_HOURS."""
        temp_dir = Path(TEMP_UPLOAD_DIR)
        if not temp_dir.exists():
            return

        cutoff_time = time.time() - (ORPHAN_FILE_AGE_HOURS * 3600)
        deleted_count = 0

        for file_path in temp_dir.glob("job_upload_*"):
            try:
                if file_path.stat().st_mtime < cutoff_time:
                    file_path.unlink()
                    deleted_count += 1
                    logger.debug(f"Deleted orphaned temp file: {file_path}")
            except Exception as e:
                logger.warning(f"Failed to delete temp file {file_path}: {e}")

        if deleted_count:
            logger.info(f"Deleted {deleted_count} orphaned temporary files")