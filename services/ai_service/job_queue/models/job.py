import enum
from datetime import datetime
from sqlalchemy import Integer, String, JSON, DateTime, Enum, Index
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func

from ai_service.job_queue.core.database import Base


class JobStatus(enum.Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"
    WEBHOOK_SENDING = "webhook_sending"
    DELIVERED = "delivered"


class Job(Base):
    __tablename__ = "jobs"

    id: Mapped[int] = mapped_column(Integer,primary_key=True,autoincrement=True)
    task_id: Mapped[int] = mapped_column(Integer,nullable=False,index=True)
    task_type: Mapped[str] = mapped_column(String(20),nullable=False)
    priority: Mapped[int] = mapped_column(Integer,nullable=False,default=2)
    
    webhook_url: Mapped[str] = mapped_column(String(500),nullable=False)
    payload: Mapped[dict] = mapped_column(JSON,nullable=False)
    
    result: Mapped[dict | None] = mapped_column(JSON,nullable=True)
    status: Mapped[JobStatus] = mapped_column(Enum(JobStatus),default=JobStatus.PENDING)
    
    retry_count: Mapped[int] = mapped_column(Integer,default=0)
    webhook_retry_count: Mapped[int] = mapped_column(Integer, default=0)
    next_retry_at: Mapped[datetime | None] = mapped_column(DateTime,nullable=True)
    
    error_message: Mapped[str | None] = mapped_column(String(500),nullable=True)
    
    created_at: Mapped[DateTime] = mapped_column(DateTime,server_default=func.now())
    updated_at: Mapped[DateTime | None] = mapped_column(DateTime,onupdate=func.now())


    __table_args__ = (
        Index(
            "ix_jobs_status_priority_created",
            "status",
            "priority", "created_at",
        ),
        Index(
            "ix_jobs_status_next_retry",
            "status",
            "next_retry_at",
        ),
    )
