from rest_framework import generics, permissions, status
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from rest_framework.views import APIView
from rest_framework.exceptions import PermissionDenied, ValidationError

from .models import Ticket, TicketReply
from .serializers import (
    TicketListSerializer, TicketDetailSerializer, TicketCreateSerializer,
    ReplyCreateSerializer, TicketReplySerializer, TicketStatusUpdateSerializer
)
from ai_tasks.models import AITask

class TicketListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = Ticket.objects.filter(user=self.request.user).order_by('-created_at')
        status_filter = self.request.query_params.get('status') # type: ignore
        if status_filter in ['Open', 'In Progress', 'Closed']:
            qs = qs.filter(status=status_filter)
        search = self.request.query_params.get('search') # type: ignore
        if search:
            qs = qs.filter(subject__icontains=search)
        return qs

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return TicketCreateSerializer
        return TicketListSerializer

    def perform_create(self, serializer):
        subject = serializer.validated_data['subject']
        description = serializer.validated_data['description']
        ticket = serializer.save(
            user=self.request.user,
            request_type='IT',
            priority='Medium',
            classification_status='pending'
        )
        AITask.objects.create(
            task_type='classification',
            target_id=ticket.id,
            payload={'subject': subject, 'description': description}
        )

class TicketDetailView(generics.RetrieveAPIView):
    serializer_class = TicketDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    def get_queryset(self):
        return Ticket.objects.filter(user=self.request.user)

class TicketReplyCreateView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ReplyCreateSerializer

    def post(self, request, pk):
        ticket = get_object_or_404(Ticket, pk=pk)
        if ticket.user != request.user and request.user.role not in ['AGENT', 'ADMIN']:
            raise PermissionDenied("You do not have permission to reply.")
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if ticket.status == "Closed":
            raise ValidationError("Cannot reply to a closed ticket.")

        reply = TicketReply.objects.create(
            ticket=ticket,
            sender=request.user,
            message=serializer.validated_data["message"],
        )
        # Update ticket's updated_at
        ticket.save(update_fields=['updated_at'])
        return Response(TicketReplySerializer(reply).data, status=status.HTTP_201_CREATED)

    
class TicketStatusUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        ticket = get_object_or_404(Ticket, pk=pk)
        if request.user.role not in ['AGENT']:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Only agents and admins can update ticket status.")
            
        serializer = TicketStatusUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        ticket.status = serializer.validated_data["status"] # type: ignore

        ticket.save(update_fields=["status"])
        return Response(TicketDetailSerializer(ticket).data)