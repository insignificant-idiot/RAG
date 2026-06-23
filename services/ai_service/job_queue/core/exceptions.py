# job_queue/core/exceptions.py

class JobError(Exception):
    """Base exception for job processing errors."""
    pass

class RetryableError(JobError):
    """Raised when a job can be retried later."""
    pass

class PermanentError(JobError):
    """Raised when a job should fail immediately without retries."""
    pass