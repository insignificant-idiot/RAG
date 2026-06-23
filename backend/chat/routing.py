from django.urls import re_path
from .consumers import ChatConsumer, UserConsumer, RAGConsumer

websocket_urlpatterns = [
    re_path(r"ws/chat/(?P<room_id>\d+)/$", ChatConsumer.as_asgi()), # type: ignore
    re_path(r"ws/notifications/$", UserConsumer.as_asgi()), # type: ignore
    re_path(r"ws/rag/$", RAGConsumer.as_asgi()), # type: ignore
]