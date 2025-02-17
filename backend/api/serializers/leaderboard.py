from rest_framework import serializers
from django.contrib.auth import get_user_model
from ..models.leaderboard import ContributorStats, ModelEngagement, Leaderboard

User = get_user_model()

class LeaderboardUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']

class ContributorStatsSerializer(serializers.ModelSerializer):
    user = LeaderboardUserSerializer()
    
    class Meta:
        model = ContributorStats
        fields = [
            'user',
            'total_contributions',
            'total_upvotes',
            'reputation_score',
            'created_at',
            'updated_at'
        ]

class ModelEngagementSerializer(serializers.ModelSerializer):
    user = LeaderboardUserSerializer()
    
    class Meta:
        model = ModelEngagement
        fields = [
            'id',
            'user',
            'model_name',
            'upvote_count',
            'comment_count',
            'engagement_score',
            'created_at',
            'updated_at'
        ]

class LeaderboardSerializer(serializers.ModelSerializer):
    class Meta:
        model = Leaderboard
        fields = [
            'id',
            'name',
            'description',
            'type',
            'is_public',
            'is_active',
            'created_at',
            'updated_at'
        ]
