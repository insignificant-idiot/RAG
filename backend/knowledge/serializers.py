from rest_framework import serializers
from .models import FAQ, KBDocument

class FAQSerializer(serializers.ModelSerializer):
    class Meta:
        model = FAQ
        fields = ['id', 'question', 'answer', 'category', 'status', 'updated_at']


class KBDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = KBDocument
        fields = ['id', 'title', 'content', 'file', 'status', 'updated_at']


class RAGQuerySerializer(serializers.Serializer):
    query = serializers.CharField()
    session_id = serializers.CharField(required=False)