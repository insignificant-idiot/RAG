from django.db import models

class AITask(models.Model):
    TASK_TYPES = (
        ('classification', 'Ticket Classification'),
        ('kb_index', 'Knowledge Base Index'),
        ('faq_index', 'FAQ Index'),
    )
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    )

    task_type = models.CharField(max_length=20, choices=TASK_TYPES)
    target_id = models.PositiveIntegerField()
    payload = models.JSONField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    retry_count = models.PositiveIntegerField(default=0)
    max_retries = models.PositiveIntegerField(default=5)
    error_message = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=['status', 'created_at']),
        ]

    def __str__(self):
        return f"{self.task_type} #{self.target_id} - {self.status}"