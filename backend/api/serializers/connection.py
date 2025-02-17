from rest_framework import serializers
from django.contrib.auth import get_user_model
from ..models.connection import (
    Connection,
    ConnectionMetrics,
    ConnectionRequest,
    BlockedUser
)
from .user import UserSerializer

User = get_user_model()

class ConnectionMetricsSerializer(serializers.ModelSerializer):
    class Meta:
        model = ConnectionMetrics
        fields = [
            'shared_models',
            'shared_verifications',
            'last_interaction',
            'interaction_count'
        ]


class ConnectionSerializer(serializers.ModelSerializer):
    follower = UserSerializer(read_only=True)
    following = UserSerializer(read_only=True)
    metrics = ConnectionMetricsSerializer(read_only=True)
    
    class Meta:
        model = Connection
        fields = [
            'id',
            'follower',
            'following',
            'status',
            'metrics',
            'created_at',
            'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']


class ConnectionRequestSerializer(serializers.ModelSerializer):
    sender = UserSerializer(read_only=True)
    receiver = UserSerializer(read_only=True)
    receiver_id = serializers.PrimaryKeyRelatedField(
        write_only=True,
        queryset=User.objects.all(),
        source='receiver'
    )
    
    class Meta:
        model = ConnectionRequest
        fields = [
            'id',
            'sender',
            'receiver',
            'receiver_id',
            'status',
            'message',
            'created_at',
            'updated_at'
        ]
        read_only_fields = ['status', 'created_at', 'updated_at']

    def validate_receiver_id(self, value):
        request = self.context.get('request')
        if request and request.user == value:
            raise serializers.ValidationError(
                "You cannot send a connection request to yourself"
            )
        return value


class BlockedUserSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    blocked_user = UserSerializer(read_only=True)
    blocked_user_id = serializers.PrimaryKeyRelatedField(
        write_only=True,
        queryset=User.objects.all(),
        source='blocked_user'
    )
    
    class Meta:
        model = BlockedUser
        fields = [
            'id',
            'user',
            'blocked_user',
            'blocked_user_id',
            'reason',
            'created_at'
        ]
        read_only_fields = ['created_at']

    def validate_blocked_user_id(self, value):
        request = self.context.get('request')
        if request and request.user == value:
            raise serializers.ValidationError("You cannot block yourself")
        return value


class ConnectionSuggestionSerializer(serializers.Serializer):
    user = UserSerializer()
    common_connections = serializers.IntegerField()
    common_models = serializers.IntegerField()
    common_verifications = serializers.IntegerField()
    score = serializers.FloatField()


class ConnectionStatsSerializer(serializers.Serializer):
    following_count = serializers.IntegerField()
    followers_count = serializers.IntegerField()
    blocked_count = serializers.IntegerField()
    pending_requests_count = serializers.IntegerField()
