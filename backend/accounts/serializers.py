# serializers.py
from django.contrib.auth.password_validation import validate_password
from django.db import transaction
from rest_framework import serializers
from rest_framework.exceptions import ValidationError
from .models import CustomUser, AgentProfile


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = CustomUser
        fields = ['email', 'password']

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        validated_data['role'] = "USER"
        return CustomUser.objects.create_user(**validated_data)
    

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = ['id', 'email', 'role', 'is_active']
        read_only_fields = ['id', 'email']


class AgentProfileSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(source="user.email")
    password = serializers.CharField(write_only=True)

    class Meta:
        model = AgentProfile
        fields = ["id", "email", "password", "department", "employee_id"]

    @transaction.atomic
    def create(self, validated_data):
        user = CustomUser.objects.create_user(
            email=validated_data.pop("user")["email"],
            password=validated_data.pop("password"),
            role="AGENT"
        )
        return AgentProfile.objects.create( user=user, **validated_data)