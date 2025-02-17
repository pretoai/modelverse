from rest_framework import serializers
from ..models.achievement import (
    Achievement,
    UserAchievement,
    AchievementRule,
    AchievementTier
)

class AchievementTierSerializer(serializers.ModelSerializer):
    class Meta:
        model = AchievementTier
        fields = [
            'id',
            'level',
            'name',
            'threshold',
            'points_bonus',
            'icon_modifier',
        ]


class AchievementRuleSerializer(serializers.ModelSerializer):
    class Meta:
        model = AchievementRule
        fields = [
            'id',
            'rule_type',
            'metric',
            'threshold',
            'timeframe_days',
        ]


class AchievementSerializer(serializers.ModelSerializer):
    tiers = AchievementTierSerializer(many=True, read_only=True)
    rules = AchievementRuleSerializer(many=True, read_only=True)
    
    class Meta:
        model = Achievement
        fields = [
            'id',
            'title',
            'description',
            'icon',
            'category',
            'points',
            'required_count',
            'is_active',
            'tiers',
            'rules',
            'created_at',
            'updated_at',
        ]


class UserAchievementSerializer(serializers.ModelSerializer):
    achievement = AchievementSerializer(read_only=True)
    current_tier = serializers.SerializerMethodField()
    next_tier = serializers.SerializerMethodField()
    
    class Meta:
        model = UserAchievement
        fields = [
            'id',
            'achievement',
            'progress',
            'completed',
            'completed_at',
            'current_tier',
            'next_tier',
            'created_at',
            'updated_at',
        ]

    def get_current_tier(self, obj):
        if not obj.achievement.tiers.exists():
            return None
        current_tier = obj.achievement.tiers.filter(threshold__lte=obj.progress).order_by('-threshold').first()
        if current_tier:
            return AchievementTierSerializer(current_tier).data
        return None

    def get_next_tier(self, obj):
        if not obj.achievement.tiers.exists():
            return None
        next_tier = obj.achievement.tiers.filter(threshold__gt=obj.progress).order_by('threshold').first()
        if next_tier:
            return AchievementTierSerializer(next_tier).data
        return None


class AchievementProgressSerializer(serializers.Serializer):
    category_progress = serializers.DictField(
        child=serializers.DictField(
            child=serializers.IntegerField()
        )
    )
    total_points = serializers.IntegerField()
    completed_achievements = serializers.IntegerField()
    current_streak = serializers.IntegerField()
    longest_streak = serializers.IntegerField()


class AchievementUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Achievement
        fields = [
            'title',
            'description',
            'icon',
            'category',
            'points',
            'required_count',
            'is_active',
        ]


class UserAchievementProgressUpdateSerializer(serializers.Serializer):
    progress = serializers.IntegerField(min_value=0)
    completed = serializers.BooleanField(required=False)
