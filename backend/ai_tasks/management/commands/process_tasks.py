import time
import logging
import json
import requests
from django.core.management.base import BaseCommand
from django.db import transaction
from django.conf import settings

from ai_tasks.models import AITask
from ai_tasks.services import AIClient

logger = logging.getLogger(__name__)
AI_URL = settings.AI_URL  # or from config

class Command(BaseCommand):
    help = 'Submit pending AI tasks to the AI service (in‑line HTTP)'

    def handle(self, *args, **options):
        self.stdout.write("Starting AI task submitter...")
        self.wait_for_ai_service()

        while True:
            try:
                with transaction.atomic():
                    task = AITask.objects.select_for_update(skip_locked=True).filter(status='pending').order_by('created_at').first()
                    if task is None:
                        time.sleep(2)
                        continue

                    self.submit_task(task)
                    task.status = 'processing'
                    task.save(update_fields=['status'])

            except Exception as e:
                logger.exception("Worker error")
                time.sleep(5)

    def wait_for_ai_service(self, max_attempts=None, initial_delay=1):
        attempt = 0
        delay = initial_delay
        while True:
            if AIClient.health_check():
                logger.info("AI service is available.")
                return
            attempt += 1
            if max_attempts and attempt >= max_attempts:
                self.stdout.write(self.style.ERROR(
                    f"AI service unreachable after {max_attempts} attempts. Exiting."
                ))
                raise SystemExit(1)
            self.stdout.write(f"Waiting for AI service (attempt {attempt})...")
            time.sleep(delay)
            delay = min(delay * 2, 60)

    def submit_task(self, task):
        webhook_url = f"{settings.DJANGO_BASE_URL}/api/internal/webhook/"
        task_type = task.task_type
        payload = task.payload

        if task_type == 'classification':
            self._post_job(
                task_id=task.id,
                task_type='classification',
                webhook_url=webhook_url,
                payload=payload  # has subject, description
            )

        elif task_type == 'kb_index':
            if payload.get('type') == 'text':
                self._post_job(
                    task_id=task.id,
                    task_type='kb_index',
                    webhook_url=webhook_url,
                    payload={
                        'id': task.target_id,
                        'title': payload['title'],
                        'content': payload['content']
                    }
                )
            elif payload.get('type') == 'file':
                # file upload
                self._post_upload_job(
                    task_id=task.id,
                    webhook_url=webhook_url,
                    file_path=payload['file_path'],
                    payload={'document_id': task.target_id}
                )
            else:
                raise ValueError(f"Unknown kb_index type: {payload.get('type')}")

        elif task_type == 'faq_index':
            self._post_job(
                task_id=task.id,
                task_type='faq_index',
                webhook_url=webhook_url,
                payload={
                    'id': task.target_id,
                    'question': payload['question'],
                    'answer': payload['answer']
                }
            )

        else:
            raise ValueError(f"Unsupported task_type: {task_type}")



    def _post_job(self, task_id, task_type, webhook_url, payload):
        url = f"{AI_URL}/job"
        json_data = {
            "task_id": task_id,
            "task_type": task_type,
            "webhook_url": webhook_url,
            "payload": payload
        }
        try:
            resp = requests.post(url, json=json_data, timeout=5)
            resp.raise_for_status()
        except Exception as e:
            logger.error(f"Job submission failed for task {task_id}: {e}")
            raise


    def _post_upload_job(self, task_id, webhook_url, file_path, payload):
        url = f"{AI_URL}/job/upload"
        with open(file_path, 'rb') as f:
            files = {"file": f}
            data = {
                "task_id": str(task_id),
                "task_type": "kb_index",
                "webhook_url": webhook_url,
                "payload": json.dumps(payload)
            }
            try:
                resp = requests.post(url, files=files, data=data, timeout=30)
                resp.raise_for_status()
            except Exception as e:
                logger.error(f"Upload job submission failed for task {task_id}: {e}")
                raise