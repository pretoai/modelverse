from django.db import models
from django.contrib.auth import get_user_model
from django.contrib.contenttypes.fields import GenericForeignKey
from django.contrib.contenttypes.models import ContentType

User = get_user_model()

class Activity(models.Model):
    ACTIVITY_TYPES = (
        ('model_upload', 'Model Upload'),
        ('model_verification', 'Model Verification'),
        ('comment', 'Comment'),
        ('achievement', 'Achievement'),
        ('contribution', 'Contribution'),
        ('follow', 'Follow'),
        ('like', 'Like'),
    )

    VISIBILITY_CHOICES = (
        ('public', 'Public'),
        ('private', 'Private'),
        ('followers', 'Followers Only'),
    )

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='activities')
    activity_type = models.CharField(max_length=50, choices=ACTIVITY_TYPES)
    
    # Generic relation to any model
    content_type = models.ForeignKey(ContentType, on_delete=models.CASCADE)
    object_id = models.CharField(max_length=50)
    content_object = GenericForeignKey('content_type', 'object_id')
    
    # Additional metadata
    metadata = models.JSONField(default=dict)
    visibility = models.CharField(max_length=20, choices=VISIBILITY_CHOICES, default='public')
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name_plural = 'Activities'
        indexes = [
            models.Index(fields=['user', '-created_at']),
            models.Index(fields=['activity_type', '-created_at']),
            models.Index(fields=['visibility', '-created_at']),
        ]

    def __str__(self):
        return f"{self.user.username} - {self.activity_type} - {self.created_at}"

    @property
    def summary(self):
        """Generate a human-readable summary of the activity"""
        if self.activity_type == 'model_upload':
            return f"uploaded a new model: {self.content_object.name}"
        elif self.activity_type == 'model_verification':
            return f"submitted a model for verification"
        elif self.activity_type == 'comment':
            return f"commented on {self.content_object.get_target_name()}"
        elif self.activity_type == 'achievement':
            return f"earned achievement: {self.content_object.title}"
        elif self.activity_type == 'contribution':
            return f"made a contribution to {self.content_object.get_target_name()}"
        elif self.activity_type == 'follow':
            return f"started following {self.content_object.username}"
        elif self.activity_type == 'like':
            return f"liked {self.content_object.get_target_name()}"
        return "performed an action"
