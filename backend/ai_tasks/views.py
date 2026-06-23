# ai_tasks/views.py
import logging
from rest_framework import permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.db import transaction
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync

from .models import AITask
from .services import AIClient
from tickets.models import Ticket
from knowledge.models import KBDocument, FAQ

logger = logging.getLogger(__name__)

@method_decorator(csrf_exempt, name='dispatch')
class InternalWebhookView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        data = request.data
        task_type = data.get('task_type')
        task_pk = data.get('task_id')
        result = data.get('result', {})
        error = data.get('error')

        if not task_type or task_pk is None:
            return Response({"error": "Missing task_type or target_id"}, status=400)

        try:
            with transaction.atomic():
                task = AITask.objects.get(task_type=task_type, id=task_pk)
        except AITask.DoesNotExist:
            logger.info(f"Ignoring webhook for already processed task {task_pk} ({task_type})")
            return Response({"status": "already_processed"}, status=200)


        try:
            if error:
                updated = AITask.objects.filter(id=task.id, status='processing').update(status='failed', error_message=error) # type: ignore
                if updated == 0:
                    # Might have already been updated -> treat as success
                    logger.warning(f"Task {task.id} already updated, ignoring") # type: ignore
                else:
                    self._mark_model_failed(task_type, task.target_id)
            else:
                updated = AITask.objects.filter(id=task.id, status='processing').update(status='completed') # type: ignore
                if updated == 0:
                    logger.warning(f"Task {task.id} already updated, ignoring") # type: ignore
                else:
                    self._update_model(task_type, task.target_id, result)
        except Exception as e:
            logger.exception(f"Model update failed for task {task.id}: {e}") # type: ignore
            AITask.objects.filter(id=task.id, status='processing').update(status='failed', error_message=f"Model update error: {str(e)}") # type: ignore
            self._mark_model_failed(task_type, task.target_id)
        finally:
            task.delete()

        try:
            self._notify(task_type, task_pk)
        except Exception as e:
            logger.exception(f"WebSocket notification failed for task {task.id}: {e}") # type: ignore

        return Response({"status": "ok"})


    def _update_model(self, task_type, target_id, result):
        if task_type == 'classification':
            try:
                ticket = Ticket.objects.get(pk=target_id)
                ticket.request_type = result.get('request_type', ticket.request_type)
                ticket.priority = result.get('priority', ticket.priority)
                ticket.classification_status = 'completed'
                ticket.save(update_fields=['request_type', 'priority', 'classification_status'])
            except Ticket.DoesNotExist:
                logger.warning(f"Ticket {target_id} not found - skipping update")

        elif task_type == 'kb_index':
            try:
                doc = KBDocument.objects.get(pk=target_id)
                doc.status = 'completed'
                doc.save(update_fields=['status'])
            except KBDocument.DoesNotExist:
                logger.warning(f"KBDocument {target_id} not found - skipping update")

        elif task_type == 'faq_index':
            try:
                faq = FAQ.objects.get(pk=target_id)
                faq.status = 'completed'
                faq.save(update_fields=['status'])
            except FAQ.DoesNotExist:
                logger.warning(f"FAQ {target_id} not found - skipping update")

    def _mark_model_failed(self, task_type, target_id):
        if task_type == 'classification':
            Ticket.objects.filter(pk=target_id).update(classification_status='failed')
        elif task_type == 'kb_index':
            KBDocument.objects.filter(pk=target_id).update(status='failed')
        elif task_type == 'faq_index':
            FAQ.objects.filter(pk=target_id).update(status='failed')



    def _notify(self, task_type, target_id):
        channel_layer = get_channel_layer()
        if not channel_layer:
            logger.warning("Channel layer not available - skipping WebSocket notifications")
            return

        if task_type == 'classification':
            try:
                ticket = Ticket.objects.get(pk=target_id)
                async_to_sync(channel_layer.group_send)(
                    f"user_{ticket.user_id}", # type: ignore
                    {"type": "ticket_updated", "ticket_id": ticket.id} # type: ignore
                )
            except Ticket.DoesNotExist:
                logger.warning(f"Ticket {target_id} not found for notification")
        elif task_type == 'kb_index':
            async_to_sync(channel_layer.group_send)(
                "admin",
                {"type": "kb_updated", "document_id": target_id}
            )
        elif task_type == 'faq_index':
            async_to_sync(channel_layer.group_send)(
                "admin",
                {"type": "faq_updated", "faq_id": target_id}
            )



class HealthCheckView(APIView):
    permission_classes = []
    def get(self, request):
        ai_ok = AIClient.health_check()
        return Response({
            "ai_service": "available" if ai_ok else "unavailable",
            "status": "healthy" if ai_ok else "degraded"
        })