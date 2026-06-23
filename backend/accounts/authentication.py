from rest_framework_simplejwt.authentication import JWTAuthentication
from http.cookies import SimpleCookie
from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError
from rest_framework_simplejwt.tokens import AccessToken

from .models import CustomUser


class CookieJWTAuthentication(JWTAuthentication):
    """
    Reads JWT from 'access_token' cookie instead of Authorization header.
    """
    def authenticate(self, request):
        token = request.COOKIES.get("access_token")
        if not token:
            return None
        validated_token = self.get_validated_token(token)
        return self.get_user(validated_token), validated_token
    

@database_sync_to_async
def get_user_from_token(user_id):
    try:
        return CustomUser.objects.get(id=user_id)
    except CustomUser.DoesNotExist:
        return AnonymousUser()


async def get_ws_user(scope):
    cookies = SimpleCookie(dict(scope.get("headers", [])).get(b"cookie", b"").decode())

    token = cookies.get("access_token")
    if not token:
        return AnonymousUser()

    try:
        payload = AccessToken(token.value) # type: ignore
        return await get_user_from_token(payload["user_id"])
    except (InvalidToken, TokenError, KeyError):
        return AnonymousUser()