from django.contrib import admin
from .models import AITask

@admin.register(AITask)
class AITaskAdmin(admin.ModelAdmin):
    list_display = ('id', 'task_type', 'target_id', 'status', 'retry_count', 'created_at')
    list_filter = ('task_type', 'status')
    readonly_fields = ('created_at', 'updated_at')
