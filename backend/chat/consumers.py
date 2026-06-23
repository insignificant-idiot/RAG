import logging
import uuid
from urllib.parse import parse_qs
from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from rest_framework_simplejwt.tokens import AccessToken
from django.contrib.auth.models import AnonymousUser

from tickets.models import Ticket, TicketReply
from accounts.models import CustomUser
from ai_tasks.services import AIClient

logger = logging.getLogger(__name__)


class ChatConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        try:
            query_string = self.scope['query_string'].decode()
            query_params = parse_qs(query_string)
            token = query_params.get('token', [None])[0]

            self.user = await self.get_user_from_token(token) if token else None

            if not self.user or self.user.is_anonymous:
                await self.close(code=4001)
                return

            self.room_id = self.scope["url_route"]["kwargs"]["room_id"] # type: ignore
            if not await self.has_room_access():
                await self.close(code=4003)
                return

            self.room_group = f"room_{self.room_id}"
            await self.accept()
            if self.channel_layer is None:
                logger.error("Channel layer not configured")
                await self.close(code=1011)
                return
            await self.channel_layer.group_add(self.room_group, self.channel_name)
        except Exception as e:
            logger.exception("WebSocket connect error")
            await self.close(code=1011)


    async def disconnect(self, code):
        logger.info(f"WebSocket disconnected: code={code}")
        if hasattr(self, "room_group"):
            await self.channel_layer.group_discard(self.room_group, self.channel_name)


    @database_sync_to_async
    def get_user_from_token(self, token):
        try: 
            access_token = AccessToken(token)
            user_id = access_token['user_id']
            return CustomUser.objects.get(id=user_id)
        except Exception:
            return AnonymousUser()


    @database_sync_to_async
    def has_room_access(self):
        try:
            ticket = Ticket.objects.select_related("user").get(id=self.room_id)
            user_owns = (ticket.user_id == self.user.id) # type: ignore
            is_agent = (self.user.role in {"AGENT"}) # type: ignore
            logger.info(f"Room {self.room_id}: user {self.user.id} (role={self.user.role}) owns={user_owns} is_agent={is_agent}") # type: ignore
            return user_owns or is_agent
        except Ticket.DoesNotExist:
            logger.warning(f"Room {self.room_id} does not exist")
            return False

    @database_sync_to_async
    def save_reply(self, message):
        ticket = Ticket.objects.get(id=self.room_id)
        return TicketReply.objects.create(ticket=ticket, sender=self.user, message=message)

    async def receive_json(self, content):
        message = content.get("message", "").strip()
        if not message:
            return
        reply = await self.save_reply(message)
        await self.channel_layer.group_send(
            self.room_group,
            {
                "type": "chat.message",
                "message": reply.message,
                "sender_role": self.user.role, # type: ignore
                "timestamp": reply.timestamp.isoformat(),
            },
        )

    async def chat_message(self, event):
        await self.send_json(
            {
                "message": event["message"],
                "sender_role": event.get("sender_role"),
                "timestamp": event.get("timestamp"),
            }
        )




class UserConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        query_string = self.scope['query_string'].decode()
        query_params = parse_qs(query_string)
        token = query_params.get('token', [None])[0]
        self.user = await self.get_user_from_token(token) if token else None
        if not self.user or self.user.is_anonymous:
            await self.close(code=4001)
            return
        self.user_group = f"user_{self.user.id}"
        await self.channel_layer.group_add(self.user_group, self.channel_name)
        await self.accept()

    async def disconnect(self, code):
        if hasattr(self, 'user_group'):
            await self.channel_layer.group_discard(self.user_group, self.channel_name)

    @database_sync_to_async
    def get_user_from_token(self, token):
        try:
            access_token = AccessToken(token)
            user_id = access_token['user_id']
            return CustomUser.objects.get(id=user_id)
        except Exception:
            return AnonymousUser()

    async def ticket_updated(self, event):
        await self.send_json({
            "type": "ticket_updated",
            "ticket_id": event["ticket_id"]
        })

    async def kb_updated(self, event):
        await self.send_json({
            "type": "kb_updated",
            "document_id": event["document_id"]
        })

    async def faq_updated(self, event):
        await self.send_json({
            "type": "faq_updated",
            "faq_id": event["faq_id"]
        })

class RAGConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        await self.accept()

    async def disconnect(self, code):
        pass

    async def receive_json(self, content):
        query = content.get('query', '').strip()
        if not query:
            await self.send_json({"error": "Missing query"})
            return

        session_id = content.get('session_id')
        if not session_id:
            session_id = str(uuid.uuid4())

        try:
            answer = AIClient.ask_question(query, session_id)
            await self.send_json({"answer": answer})
        except Exception as e:
            logger.exception("RAG error")
            await self.send_json({"error": str(e)})