from rest_framework import serializers
from django.contrib.auth import get_user_model
from ..models.profile import ContributorProfile, Engagement, Badge

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']
        read_only_fields = ['id']

class ContributorProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.CharField(source='user.email', read_only=True)

    class Meta:
        model = ContributorProfile
        fields = [
            'id', 'user', 'username', 'email', 'bio',
            'profile_picture', 'enterprise_company',
            'contribution_count', 'total_upvotes',
            'member_since', 'daily_streak'
        ]
        read_only_fields = ['id', 'contribution_count', 'total_upvotes', 'member_since', 'daily_streak']

class ProfileUpdateSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', required=False)
    email = serializers.EmailField(source='user.email', required=False)

    class Meta:
        model = ContributorProfile
        fields = ['username', 'email', 'bio', 'enterprise_company']

    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', {})
        # Update user fields
        if user_data:
            user = instance.user
            for attr, value in user_data.items():
                setattr(user, attr, value)
            user.save()
        
        # Update profile fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        
        return instance

class ProfileStatsSerializer(serializers.ModelSerializer):
    last_30_days = serializers.SerializerMethodField()

    class Meta:
        model = ContributorProfile
        fields = [
            'contribution_count',
            'total_upvotes',
            'member_since',
            'daily_streak',
            'last_30_days'
        ]

    def get_last_30_days(self, obj):
        return {
            'total_discussions': obj.get_discussions_count_last_30_days(),
            'total_replies': obj.get_replies_count_last_30_days(),
            'total_upvotes_given': obj.get_upvotes_given_last_30_days(),
            'total_upvotes_received': obj.get_upvotes_received_last_30_days()
        }

class BadgeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Badge
        fields = [
            'id',
            'name',
            'description',
            'category',
            'created_at'
        ]

class EngagementSerializer(serializers.ModelSerializer):
    total_contributions = serializers.SerializerMethodField()
    total_engagement = serializers.SerializerMethodField()

    class Meta:
        model = Engagement
        fields = [
            'date',
            'discussions_created',
            'replies_posted',
            'upvotes_given',
            'upvotes_received',
            'total_contributions',
            'total_engagement'
        ]

    def get_total_contributions(self, obj):
        return obj.discussions_created + obj.replies_posted

    def get_total_engagement(self, obj):
        return obj.upvotes_given + obj.upvotes_received
