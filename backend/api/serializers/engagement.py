from rest_framework import serializers
from django.contrib.auth import get_user_model
from ...models.engagement import Comment, ModelUpvote, ModelEngagement

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'avatar_url']

class CommentSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    reply_count = serializers.IntegerField(read_only=True)
    is_owner = serializers.SerializerMethodField()
    
    class Meta:
        model = Comment
        fields = [
            'id', 'user', 'content', 'created_at', 
            'updated_at', 'is_edited', 'reply_count',
            'is_owner'
        ]
        read_only_fields = ['user', 'is_edited', 'created_at', 'updated_at']

    def get_is_owner(self, obj):
        request = self.context.get('request')
        return request and request.user.is_authenticated and obj.user_id == request.user.id

class CommentDetailSerializer(CommentSerializer):
    replies = serializers.SerializerMethodField()

    class Meta(CommentSerializer.Meta):
        fields = CommentSerializer.Meta.fields + ['replies']

    def get_replies(self, obj):
        replies = obj.replies.all().order_by('-created_at')
        return CommentSerializer(replies, many=True, context=self.context).data

class ModelEngagementSerializer(serializers.ModelSerializer):
    is_upvoted = serializers.SerializerMethodField()
    
    class Meta:
        model = ModelEngagement
        fields = [
            'upvote_count', 'comment_count', 
            'engagement_score', 'last_activity',
            'is_upvoted'
        ]
        read_only_fields = fields

    def get_is_upvoted(self, obj):
        request = self.context.get('request')
        if not request or not request.user.is_authenticated:
            return False
        return ModelUpvote.objects.filter(
            user=request.user,
            model=obj.model
        ).exists()
