from rest_framework import generics, permissions, status
from rest_framework.filters import SearchFilter
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError
from django.conf import settings
from .permissions import IsAdminUser
from api.throttles import LoginThrottle, RegisterThrottle
from .models import CustomUser, AgentProfile
from .serializers import UserSerializer, RegisterSerializer, AgentProfileSerializer


class RegisterView(generics.CreateAPIView):
    queryset = RegisterSerializer.Meta.model.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]
    throttle_classes = [RegisterThrottle]

class LoginView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [LoginThrottle]

    def post(self, request):
        email = request.data.get("email")
        password = request.data.get("password")
        if not email or not password:
            return Response({"detail": "Email and password required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = CustomUser.objects.get(email=email)
        except CustomUser.DoesNotExist:
            return Response({"detail": "Invalid credentials"}, status=status.HTTP_401_UNAUTHORIZED)

        if not user.check_password(password):
            return Response({"detail": "Invalid credentials"}, status=status.HTTP_401_UNAUTHORIZED)

        refresh = RefreshToken.for_user(user)
        access_token = str(refresh.access_token)
        refresh_token = str(refresh)
        user_data = UserSerializer(user).data
        response = Response({"user": user_data, "access": access_token }, status=status.HTTP_200_OK)
        cookie_settings = {
            "httponly": True,
            "secure": False,
            "samesite": "Lax",
        }

        response.set_cookie("access_token", access_token, max_age=int(settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"].total_seconds()), **cookie_settings)
        response.set_cookie("refresh_token", refresh_token, max_age=7*24*60*60, **cookie_settings)
        return response


class CookieTokenRefreshView(TokenRefreshView):
    def post(self, request, *args, **kwargs):
        refresh_token = request.COOKIES.get('refresh_token')
        if not refresh_token:
            raise InvalidToken('No refresh token provided')
        
        serializer = self.get_serializer(data={'refresh': refresh_token})
        try:
            serializer.is_valid(raise_exception=True)
        except TokenError as e:
            response = Response({'detail': str(e)}, status=status.HTTP_401_UNAUTHORIZED)
            response.delete_cookie('access_token')
            response.delete_cookie('refresh_token')
            return response
        except ValidationError as e:
            return Response({'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)
        
        access_token = serializer.validated_data['access']
        response = Response({'access': access_token}, status=status.HTTP_200_OK)
        
        if 'refresh' in serializer.validated_data:
            new_refresh_token = serializer.validated_data['refresh']
            response.set_cookie(
                'refresh_token',
                new_refresh_token,
                max_age=7*24*60*60,
                httponly=True,
                secure=False,
                samesite='Lax'
            )
        
        response.set_cookie(
            'access_token',
            access_token,
            max_age=int(settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"].total_seconds()),
            httponly=True,
            secure=False,
            samesite='Lax'
        )
        return response
    
class WebSocketTokenView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        from datetime import timedelta
        from rest_framework_simplejwt.tokens import RefreshToken
        refresh = RefreshToken.for_user(request.user)
        access_token = refresh.access_token
        access_token.set_exp(lifetime=timedelta(minutes=5))
        return Response({"token": str(access_token)})

  
    
class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    def post(self, request):
        response = Response({"detail": "Logged out"}, status= status.HTTP_200_OK)
        response.delete_cookie("access_token")
        response.delete_cookie("refresh_token")
        return response

class CurrentUserView(generics.RetrieveAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]
    def get_object(self):
        return self.request.user

class UserListView(generics.ListAPIView):
    queryset = CustomUser.objects.filter(role="USER")
    serializer_class = UserSerializer
    permission_classes = [IsAdminUser]
    filter_backends = [SearchFilter]
    search_fields = ["email"]


class UserDetailView(generics.RetrieveUpdateAPIView):
    queryset = CustomUser.objects.filter(role="USER")
    serializer_class = UserSerializer
    permission_classes = [IsAdminUser]

    def patch(self, request, *args, **kwargs):
        user = self.get_object()
        user.is_active = False
        user.save(update_fields=["is_active"])
        return Response({"detail": "User deactivated"}, status=status.HTTP_200_OK)


class AgentProfileListCreateView(generics.ListCreateAPIView):
    queryset = AgentProfile.objects.select_related("user")
    serializer_class = AgentProfileSerializer
    permission_classes = [IsAdminUser]


class AgentProfileDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = AgentProfile.objects.select_related("user")
    serializer_class = AgentProfileSerializer
    permission_classes = [IsAdminUser]

    def perform_destroy(self, instance):
        instance.user.delete()