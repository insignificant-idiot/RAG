import os
from rest_framework import generics, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.generics import ListAPIView
from django.shortcuts import get_object_or_404
from accounts.permissions import IsAdminUser
from api.throttles import FAQThrottle
from ai_tasks.services import AIClient
from ai_tasks.models import AITask
from .models import FAQ, KBDocument
from .serializers import FAQSerializer, KBDocumentSerializer

class FAQSearchView(ListAPIView):
    serializer_class = FAQSerializer
    permission_classes = [permissions.AllowAny]
    throttle_classes = [FAQThrottle]

    def get_queryset(self):
        query = self.request.query_params.get('q', '') # type: ignore
        if query:
            return FAQ.objects.filter(question__icontains=query)
        return FAQ.objects.none()



class AdminFAQListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = FAQSerializer
    queryset = FAQ.objects.all()

    def perform_create(self, serializer):
        faq = serializer.save(status='pending')
        AITask.objects.create(
            task_type='faq_index',
            target_id=faq.id,
            payload={'question': faq.question, 'answer': faq.answer}
        )



class AdminFAQDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = FAQSerializer
    queryset = FAQ.objects.all()

    def perform_update(self, serializer):
        faq = serializer.save(status='pending')
        AITask.objects.create(
            task_type='faq_index',
            target_id=faq.id,
            payload={'question': faq.question, 'answer': faq.answer}
        )

    def perform_destroy(self, instance):
        AIClient.delete_faq(instance.id)
        instance.delete()



class AdminKBDocumentListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = KBDocumentSerializer
    queryset = KBDocument.objects.all()

    def perform_create(self, serializer):
        doc = serializer.save(status='pending')
        if doc.content:
            AITask.objects.create(
                task_type='kb_index',
                target_id=doc.id,
                payload={'type': 'text', 'title': doc.title, 'content': doc.content}
            )
        elif doc.file:
            AITask.objects.create(
                task_type='kb_index',
                target_id=doc.id,
                payload={'type': 'file', 'file_path': doc.file.path, 'filename': doc.file.name}
            )



class AdminKBDocumentDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = KBDocumentSerializer
    queryset = KBDocument.objects.all()

    def perform_update(self, serializer):
        doc = serializer.save(status='pending')
        AIClient.delete_kb_document(doc.id)
        if doc.content:
            AITask.objects.create(
                task_type='kb_index',
                target_id=doc.id,
                payload={'type': 'text', 'title': doc.title, 'content': doc.content}
            )
        elif doc.file:
            AITask.objects.create(
                task_type='kb_index',
                target_id=doc.id,
                payload={'type': 'file', 'file_path': doc.file.path, 'filename': doc.file.name}
            )

    def perform_destroy(self, instance):
        AIClient.delete_kb_document(instance.id)
        if instance.file and os.path.isfile(instance.file.path):
            os.remove(instance.file.path)
        instance.delete()



class KBReindexView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request):
        for doc in KBDocument.objects.all():
            AIClient.delete_kb_document(doc.id) # type: ignore
            if doc.content:
                AITask.objects.create(
                    task_type='kb_index',
                    target_id=doc.id, # type: ignore
                    payload={'type': 'text', 'title': doc.title, 'content': doc.content}
                )
            elif doc.file:
                AITask.objects.create(
                    task_type='kb_index',
                    target_id=doc.id, # type: ignore
                    payload={'type': 'file', 'file_path': doc.file.path, 'filename': doc.file.name}
                )
            doc.status = 'pending'
            doc.save(update_fields=['status'])
        return Response({'message': 'All documents queued for re-indexing'})



class AdminKBRetryView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        doc = get_object_or_404(KBDocument, pk=pk)
        if doc.status != 'failed':
            return Response({"error": "Document is not in failed state"}, status=400)
        doc.status = 'pending'
        doc.save(update_fields=['status'])
        if doc.content:
            AITask.objects.create(
                task_type='kb_index',
                target_id=doc.id, # type: ignore
                payload={'type': 'text', 'title': doc.title, 'content': doc.content}
            )
        elif doc.file:
            AITask.objects.create(
                task_type='kb_index',
                target_id=doc.id, # type: ignore
                payload={'type': 'file', 'file_path': doc.file.path, 'filename': doc.file.name}
            )
        return Response({"status": "retry queued"})



class AdminFAQRetryView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        faq = get_object_or_404(FAQ, pk=pk)
        if faq.status != 'failed':
            return Response({"error": "FAQ is not in failed state"}, status=400)
        faq.status = 'pending'
        faq.save(update_fields=['status'])
        AITask.objects.create(
            task_type='faq_index',
            target_id=faq.id, # type: ignore
            payload={'question': faq.question, 'answer': faq.answer}
        )
        return Response({"status": "retry queued"})
    


class AdminKBRetryFailedView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request):
        failed_docs = KBDocument.objects.filter(status='failed')
        count = 0
        for doc in failed_docs:
            doc.status = 'pending'
            doc.save(update_fields=['status'])
            if doc.content:
                AITask.objects.create(
                    task_type='kb_index',
                    target_id=doc.id, # type: ignore
                    payload={'type': 'text', 'title': doc.title, 'content': doc.content}
                )
            elif doc.file:
                AITask.objects.create(
                    task_type='kb_index',
                    target_id=doc.id, # type: ignore
                    payload={'type': 'file', 'file_path': doc.file.path, 'filename': doc.file.name}
                )
            count += 1
        return Response({"status": "retry queued", "count": count})
    

class AdminFAQRetryFailedView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request):
        failed_faqs = FAQ.objects.filter(status='failed')
        count = 0
        for faq in failed_faqs:
            faq.status = 'pending'
            faq.save(update_fields=['status'])
            AITask.objects.create(
                task_type='faq_index',
                target_id=faq.id, # type: ignore
                payload={'question': faq.question, 'answer': faq.answer}
            )
            count += 1
        return Response({"status": "retry queued", "count": count})