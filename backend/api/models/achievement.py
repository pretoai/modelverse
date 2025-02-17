from django.db import models
from django.contrib.auth import get_user_model
from django.core.validators import MinValueValidator, MaxValueValidator

User = get_user_model()

class Achievement(models.Model):
    CATEGORY_CHOICES = (
        ('models', 'Models'),
        ('verification', 'Verification'),
        ('community', 'Community'),
        ('contribution', 'Contribution'),
    )

    title = models.CharField(max_length=100)
    description = models.TextField()
    icon = models.CharField(max_length=50)  # Icon identifier for frontend
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    points = models.IntegerField(default=0)
    required_count = models.IntegerField(default=1)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['category', 'points']

    def __str__(self):
        return f"{self.title} ({self.category})"


class UserAchievement(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='achievements')
    achievement = models.ForeignKey(Achievement, on_delete=models.CASCADE)
    progress = models.IntegerField(default=0)
    completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('user', 'achievement')
        ordering = ['-completed_at', '-updated_at']

    def __str__(self):
        return f"{self.user.username} - {self.achievement.title}"


class AchievementRule(models.Model):
    """Rules that define how achievements are earned"""
    RULE_TYPES = (
        ('count', 'Count Based'),
        ('streak', 'Streak Based'),
        ('quality', 'Quality Based'),
        ('time', 'Time Based'),
    )

    achievement = models.ForeignKey(Achievement, on_delete=models.CASCADE, related_name='rules')
    rule_type = models.CharField(max_length=20, choices=RULE_TYPES)
    metric = models.CharField(max_length=100)  # What to measure (e.g., 'models_uploaded', 'verification_reviews')
    threshold = models.IntegerField()  # Target value to achieve
    timeframe_days = models.IntegerField(null=True, blank=True)  # Optional timeframe for the rule
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['achievement', 'rule_type']

    def __str__(self):
        return f"{self.achievement.title} - {self.rule_type} Rule"


class AchievementTier(models.Model):
    """Tiers within an achievement (e.g., Bronze, Silver, Gold)"""
    TIER_LEVELS = (
        (1, 'Bronze'),
        (2, 'Silver'),
        (3, 'Gold'),
        (4, 'Platinum'),
        (5, 'Diamond'),
    )

    achievement = models.ForeignKey(Achievement, on_delete=models.CASCADE, related_name='tiers')
    level = models.IntegerField(choices=TIER_LEVELS)
    name = models.CharField(max_length=50)
    threshold = models.IntegerField()  # Required value to reach this tier
    points_bonus = models.IntegerField(default=0)  # Extra points for reaching this tier
    icon_modifier = models.CharField(max_length=50, null=True, blank=True)  # Optional icon modification
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('achievement', 'level')
        ordering = ['achievement', 'level']

    def __str__(self):
        return f"{self.achievement.title} - {self.name}"
