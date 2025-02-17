from django.db import models
from django.contrib.auth import get_user_model
from django.utils import timezone

User = get_user_model()

class ContributorStats(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='contributor_stats')
    total_models = models.PositiveIntegerField(default=0)
    total_upvotes_received = models.PositiveIntegerField(default=0)
    total_comments_received = models.PositiveIntegerField(default=0)
    engagement_score = models.FloatField(default=0)
    last_contribution = models.DateTimeField(default=timezone.now)
    
    class Meta:
        indexes = [
            models.Index(fields=['-engagement_score']),
            models.Index(fields=['-last_contribution'])
        ]
        
    def update_engagement_score(self):
        # Simple scoring formula: models * 10 + upvotes * 2 + comments
        self.engagement_score = (
            self.total_models * 10 +
            self.total_upvotes_received * 2 +
            self.total_comments_received
        )
        self.save()
