from django.db import models

# Create your models here.

from django.db import models
from django.conf import settings

class Ticket(models.Model):
    REQUEST_TYPES = [('IT','IT'), ('HR','HR'), ('Facilities','Facilities')]
    PRIORITIES = [('High','High'), ('Medium','Medium'), ('Low','Low')]
    STATUSES = [('Open','Open'), ('In Progress','In Progress'), ('Closed','Closed')]
    CLASSIFICATION_STATUS = [('pending', 'Pending'), ('completed', 'Completed'), ('failed', 'Failed')]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='tickets')
    subject = models.CharField(max_length=255)
    description = models.TextField()
    request_type = models.CharField(max_length=20, choices=REQUEST_TYPES)
    priority = models.CharField(max_length=10, choices=PRIORITIES)
    status = models.CharField(max_length=20, choices=STATUSES, default='Open')
    classification_status = models.CharField(max_length=20, choices=CLASSIFICATION_STATUS, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Ticket {self.id} - {self.subject}" # type: ignore

class TicketReply(models.Model):
    # SENDER_TYPES = [
    #     ('USER', 'USER'),
    #     ('AGENT', 'AGENT'),
    #     ('AI', 'AI')
    # ]
    ticket = models.ForeignKey(Ticket, on_delete=models.CASCADE, related_name='replies')
    sender = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    # sender_type = models.CharField(max_length=10, choices=SENDER_TYPES)
    message = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['timestamp']