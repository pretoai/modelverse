from django.db import models
from django.conf import settings

class ContributorStats(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    total_contributions = models.IntegerField(default=0)
    total_upvotes = models.IntegerField(default=0)
    reputation_score = models.FloatField(default=0.0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-reputation_score']

class ModelEngagement(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    model_name = models.CharField(max_length=255)
    upvotes = models.IntegerField(default=0)
    comment_count = models.IntegerField(default=0)
    engagement_score = models.FloatField(default=0.0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['user', 'model_name']
        ordering = ['-engagement_score']

    @property
    def upvote_count(self):
        return self.upvotes

class Leaderboard(models.Model):
    LEADERBOARD_TYPES = [
        ('MODEL_RATING', 'Model Rating'),
        ('CONTRIBUTION', 'Contribution'),
        ('ENGAGEMENT', 'Engagement'),
    ]

    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    type = models.CharField(max_length=50, choices=LEADERBOARD_TYPES)
    is_public = models.BooleanField(default=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} ({self.type})"
