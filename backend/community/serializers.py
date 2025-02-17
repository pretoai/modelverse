from rest_framework import serializers
from .models import Discussion, DiscussionComment, ModelRating
from users.serializers import UserSerializer
from aimodels.serializers import AIModelSerializer

class DiscussionCommentSerializer(serializers.ModelSerializer):
    creator = UserSerializer(read_only=True)
    author_name = serializers.CharField(source='creator.username', read_only=True)
    replies = serializers.SerializerMethodField()
    
    class Meta:
        model = DiscussionComment
        fields = [
            'id', 'content', 'creator', 'author_name', 
            'parent_comment', 'replies', 
            'likes_count', 'created_at'
        ]
        read_only_fields = ['author_name', 'created_at']
    
    def get_replies(self, obj):
        replies = DiscussionComment.objects.filter(parent_comment=obj)
        return DiscussionCommentSerializer(replies, many=True).data

class DiscussionSerializer(serializers.ModelSerializer):
    creator = UserSerializer(read_only=True)
    creator_name = serializers.CharField(source='creator.username', read_only=True)
    related_model = AIModelSerializer(read_only=True)
    comments = serializers.SerializerMethodField()
    
    class Meta:
        model = Discussion
        fields = [
            'id', 'title', 'slug', 'content', 
            'creator', 'creator_name', 'related_model', 
            'category', 'created_at', 
            'views_count', 'likes_count', 
            'comments'
        ]
        read_only_fields = ['creator_name', 'created_at', 'updated_at', 'views_count']
    
    def get_comments(self, obj):
        # Get top-level comments
        comments = DiscussionComment.objects.filter(discussion=obj, parent_comment=None)
        return DiscussionCommentSerializer(comments, many=True).data

class ModelRatingSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    user_name = serializers.CharField(source='user.username', read_only=True)
    model = AIModelSerializer(read_only=True)
    
    class Meta:
        model = ModelRating
        fields = [
            'id', 'model', 'user', 'user_name', 
            'rating', 'review', 'created_at'
        ]
        read_only_fields = ['user_name', 'created_at']
