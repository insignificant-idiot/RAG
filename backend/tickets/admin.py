from django.contrib import admin

# Register your models here.

from .models import Ticket, TicketReply
admin.site.register(Ticket)
admin.site.register(TicketReply)