from rest_framework import serializers
from django.contrib.contenttypes.models import ContentType
from ..models.activity import Activity
from .user import UserSerializer

class ActivitySerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    content_type_name = serializers.SerializerMethodField()
    summary = serializers.CharField(read_only=True)
    content_object_data = serializers.SerializerMethodField()

    class Meta:
        model = Activity
        fields = [
            'id',
            'user',
            'activity_type',
            'content_type_name',
            'object_id',
            'metadata',
            'visibility',
            'created_at',
            'updated_at',
            'summary',
            'content_object_data',
        ]
        read_only_fields = ['created_at', 'updated_at']

    def get_content_type_name(self, obj):
        return obj.content_type.model

    def get_content_object_data(self, obj):
        """
        Get serialized data for the content object based on its type
        """
        if not obj.content_object:
            return None

        # Import serializers here to avoid circular imports
        from .models import AIModelSerializer
        from .verification import VerificationRequestSerializer
        from .comment import CommentSerializer
        from .achievement import AchievementSerializer

        content_type = obj.content_type.model

        if content_type == 'aimodel':
            return AIModelSerializer(obj.content_object).data
        elif content_type == 'verificationrequest':
            return VerificationRequestSerializer(obj.content_object).data
        elif content_type == 'comment':
            return CommentSerializer(obj.content_object).data
        elif content_type == 'achievement':
            return AchievementSerializer(obj.content_object).data
        elif content_type == 'user':
            return UserSerializer(obj.content_object).data
        
        return None

class ActivityCreateSerializer(serializers.ModelSerializer):
    content_type = serializers.CharField(write_only=True)
    object_id = serializers.CharField(write_only=True)

    class Meta:
        model = Activity
        fields = [
            'activity_type',
            'content_type',
            'object_id',
            'metadata',
            'visibility',
        ]

    def validate_content_type(self, value):
        try:
            app_label, model = value.split('.')
            return ContentType.objects.get(app_label=app_label, model=model)
        except (ValueError, ContentType.DoesNotExist):
            raise serializers.ValidationError("Invalid content type")
