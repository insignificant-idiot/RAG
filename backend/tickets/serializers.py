from rest_framework import serializers
from .models import Ticket, TicketReply

class TicketReplySerializer(serializers.ModelSerializer):
    sender_role = serializers.CharField(source='sender.role', read_only=True)
    sender_email = serializers.CharField(source='sender.email', read_only=True)
    class Meta:
        model = TicketReply
        fields = ['sender_role', 'sender_email', 'message', 'timestamp']

class TicketListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = ['id', 'subject', 'request_type', 'priority',
                  'status', 'created_at', 'updated_at']
        read_only_fields = ['request_type', 'priority', 'status']

class TicketDetailSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source='user.email', read_only=True)
    replies = TicketReplySerializer(many=True, read_only=True)
    class Meta:
        model = Ticket
        fields = ['id', 'user_email', 'subject', 'description', 'request_type', 'priority',
                  'status', 'created_at', 'updated_at', 'replies']
        read_only_fields = ['request_type', 'priority', 'status']

class TicketCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = ['subject', 'description']

class ReplyCreateSerializer(serializers.Serializer):
    message = serializers.CharField(max_length=5000, trim_whitespace=True)

class TicketStatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=Ticket.STATUSES)