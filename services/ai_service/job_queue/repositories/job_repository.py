from datetime import datetime
from typing import Optional, Sequence
from sqlalchemy.orm import Session
from sqlalchemy import select, func
from ai_service.app.core.config import MAX_PROCESSING_RETRIES, MAX_WEBHOOK_RETRIES, MAX_RETRY_DELAY
from ai_service.job_queue.models.job import Job, JobStatus


class JobRepository:

    def create(self, session: Session, job_data: dict) -> Job:
        job = Job(**job_data)
        session.add(job)
        session.commit()
        session.refresh(job)
        return job

    def get_by_id(self, session: Session, job_id: int) -> Optional[Job]:
        return session.get(Job, job_id)

    def get_pending_job(self, session: Session, now: datetime) -> Optional[Job]:
        """Select one pending job that is due for retry, with FOR UPDATE SKIP LOCKED."""
        query = (
            select(Job)
            .where(Job.status == JobStatus.PENDING)
            .where(Job.next_retry_at <= now)
            .order_by(Job.priority, Job.created_at)
            .with_for_update(skip_locked=True)
            .limit(1)
        )
        return session.execute(query).scalar_one_or_none()

    def get_jobs_for_webhook(self, session: Session, now: datetime) -> Sequence[Job]:
        """
        Select all jobs that are ready for webhook delivery
        (COMPLETED or FAILED) with next_retry_at due, with FOR UPDATE SKIP LOCKED.
        """
        stmt = (
            select(Job)
            .where(Job.status.in_([JobStatus.COMPLETED, JobStatus.FAILED]))
            .where(Job.next_retry_at <= now)
            .with_for_update(skip_locked=True)
        )
        return session.execute(stmt).scalars().all()

    def get_earliest_next_retry(self, session: Session, now: datetime) -> Optional[datetime]:
        """
        Return the earliest next_retry_at among pending or completed/failed jobs that are not due yet.
        """
        stmt = (
            select(func.min(Job.next_retry_at))
            .where(Job.status.in_([JobStatus.PENDING, JobStatus.COMPLETED, JobStatus.FAILED]))
            .where(Job.next_retry_at > now)
        )
        return session.execute(stmt).scalar_one_or_none()

    def update(self, session: Session, job: Job):
        session.commit()

    def delete_old_jobs(self, session: Session, cutoff: datetime) -> int:
        """Delete delivered or failed jobs older than cutoff."""
        stmt = (
            select(Job)
            .where(Job.status.in_([JobStatus.DELIVERED, JobStatus.FAILED]))
            .where(Job.created_at < cutoff)
        )
        jobs = session.execute(stmt).scalars().all()
        count = len(jobs)
        for job in jobs:
            session.delete(job)
        session.commit()
        return count