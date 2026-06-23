import logging
import httpx
from ai_service.job_queue.models.job import Job

logger = logging.getLogger(__name__)


class WebhookDeliverer:
    async def send(self, job: Job) -> bool:
        payload = {
            "task_type": job.task_type,
            "task_id": job.task_id,
            "result": job.result,
            "error": job.error_message
        }
        try:
            async with httpx.AsyncClient(timeout=10) as client:
                resp = await client.post(job.webhook_url, json=payload)
                resp.raise_for_status()
                logger.info(f"Webhook delivered for task {job.task_id}")
                return True
        except Exception as e:
            logger.error(f"Webhook delivery failed for task {job.task_id}: {e}")
            return False