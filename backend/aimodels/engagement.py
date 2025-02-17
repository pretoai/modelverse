from django.db import models
from django.contrib.auth import get_user_model
from django.utils import timezone

User = get_user_model()

class ModelUpvote(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='upvotes')
    model = models.ForeignKey('Model', on_delete=models.CASCADE, related_name='upvotes')
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('user', 'model')
        indexes = [
            models.Index(fields=['model', '-created_at']),
        ]

class Comment(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='comments')
    model = models.ForeignKey('Model', on_delete=models.CASCADE, related_name='comments')
    parent = models.ForeignKey('self', null=True, blank=True, on_delete=models.CASCADE, related_name='replies')
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_edited = models.BooleanField(default=False)
    
    class Meta:
        indexes = [
            models.Index(fields=['model', '-created_at']),
            models.Index(fields=['parent', '-created_at']),
        ]

    def save(self, *args, **kwargs):
        if not self._state.adding and self.updated_at > self.created_at:
            self.is_edited = True
        super().save(*args, **kwargs)

class ModelEngagement(models.Model):
    """Cache table for quick access to engagement metrics"""
    model = models.OneToOneField('Model', on_delete=models.CASCADE, related_name='engagement')
    upvote_count = models.PositiveIntegerField(default=0)
    comment_count = models.PositiveIntegerField(default=0)
    engagement_score = models.FloatField(default=0)  # Calculated field for ranking
    last_activity = models.DateTimeField(default=timezone.now)
    
    class Meta:
        indexes = [
            models.Index(fields=['-engagement_score']),
            models.Index(fields=['-last_activity']),
        ]
