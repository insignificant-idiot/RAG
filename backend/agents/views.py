from datetime import date
from django.db.models import Count, Q
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import generics
from accounts.permissions import IsAgent
from tickets.models import Ticket
from tickets.serializers import TicketListSerializer, TicketDetailSerializer, TicketReplySerializer, ReplyCreateSerializer, TicketStatusUpdateSerializer


class AgentDashboardView(APIView):
    permission_classes = [IsAgent]

    def get(self, request):
        agent = request.user.agent_profile
        today = date.today()
        tickets = Ticket.objects.all()

        data = {
            "total_open": tickets.filter(status__in=["Open", "In Progress"]).count(),
            "closed_today": tickets.filter(status="Closed", updated_at__date=today).count(),
            "charts": {
                "by_type": list(
                    tickets.values("request_type").annotate(count=Count("id"))
                ),
                "by_priority": list(
                    tickets.values("priority").annotate(count=Count("id"))
                ),
                "by_status": list(
                    tickets.values("status").annotate(count=Count("id"))
                ),
            },
        }
        return Response(data)


class AgentQueueView(generics.ListAPIView):
    serializer_class = TicketListSerializer
    permission_classes = [IsAgent]

    def get_queryset(self):
        qs = Ticket.objects.all().order_by("-created_at")

        request_type = self.request.query_params.get("request_type") # type: ignore
        priority = self.request.query_params.get("priority") # type: ignore
        status_filter = self.request.query_params.get("status") # type: ignore
        search = self.request.query_params.get("search") # type: ignore
        if request_type:
            qs = qs.filter(request_type=request_type)
        if priority:
            qs = qs.filter(priority=priority)
        if status_filter:
            qs = qs.filter(status=status_filter)
        if search:
            qs = qs.filter(Q(subject__icontains=search) | Q(description__icontains=search))
        return qs


class AgentTicketDetailView(generics.RetrieveAPIView):
    serializer_class = TicketDetailSerializer
    permission_classes = [IsAgent]
    queryset = Ticket.objects.all()