import uuid
from django.db import models
from django.utils import timezone
from users.models import CustomUser
from aimodels.models import AIModel

class Discussion(models.Model):
    """
    Represents a discussion or forum post about a model
    """
    CATEGORY_CHOICES = [
        ('GENERAL', 'General Discussion'),
        ('ISSUE', 'Issue Report'),
        ('FEATURE', 'Feature Request'),
        ('HELP', 'Help Needed')
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    model = models.ForeignKey(AIModel, on_delete=models.CASCADE, related_name='discussions')
    author = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='discussions')
    title = models.CharField(max_length=255)
    content = models.TextField()
    status = models.CharField(max_length=20)  # "open" or "closed"
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='GENERAL')
    
    # Timestamps
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.model.name} - {self.title}"

class DiscussionComment(models.Model):
    """
    Comments on discussions with threading support
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    discussion = models.ForeignKey(Discussion, on_delete=models.CASCADE, related_name='comments')
    content = models.TextField()
    
    # User and Parent Comment
    creator = models.ForeignKey(CustomUser, on_delete=models.CASCADE)
    parent_comment = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='replies')
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # Engagement Metrics
    likes_count = models.IntegerField(default=0)
    
    # Advanced Comment Features
    is_edited = models.BooleanField(default=False)
    is_deleted = models.BooleanField(default=False)
    
    def soft_delete(self):
        """
        Soft delete a comment instead of hard deletion
        """
        self.is_deleted = True
        self.content = '[Deleted]'
        self.save()
    
    def __str__(self):
        return f"Comment by {self.creator.username} on {self.discussion.title}"

class ModelRating(models.Model):
    """
    User ratings for AI models
    """
    RATING_CHOICES = [
        (1, 'Poor'),
        (2, 'Below Average'),
        (3, 'Average'),
        (4, 'Good'),
        (5, 'Excellent')
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    model = models.ForeignKey(AIModel, on_delete=models.CASCADE, related_name='ratings')
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE)
    
    rating = models.IntegerField(choices=RATING_CHOICES)
    review = models.TextField(blank=True, null=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['model', 'user']
    
    def __str__(self):
        return f"{self.user.username}'s rating for {self.model.name}"

class CommunityActivity(models.Model):
    """
    Comprehensive tracking of user community activities
    """
    ACTIVITY_TYPES = [
        ('DISCUSSION_CREATED', 'Discussion Created'),
        ('DISCUSSION_COMMENTED', 'Discussion Commented'),
        ('MODEL_RATED', 'Model Rated'),
        ('MODEL_UPLOADED', 'Model Uploaded'),
        ('MODEL_COMMENTED', 'Model Commented')
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='community_activities')
    activity_type = models.CharField(max_length=50, choices=ACTIVITY_TYPES)
    entity_id = models.UUIDField()
    entity_type = models.CharField(max_length=50)
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    @classmethod
    def log_activity(cls, user, activity_type, entity_id, entity_type, metadata=None):
        """
        Centralized method to log user activities
        """
        return cls.objects.create(
            user=user,
            activity_type=activity_type,
            entity_id=entity_id,
            entity_type=entity_type,
            metadata=metadata or {}
        )

class UserContributionProfile(models.Model):
    """
    Comprehensive user contribution tracking
    """
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE, primary_key=True)
    
    # Contribution Metrics
    total_discussions = models.IntegerField(default=0)
    total_comments = models.IntegerField(default=0)
    total_model_uploads = models.IntegerField(default=0)
    total_model_ratings = models.IntegerField(default=0)
    
    # Advanced Scoring
    contribution_score = models.FloatField(default=0)
    community_impact_score = models.FloatField(default=0)
    
    def update_contribution_metrics(self):
        """
        Dynamically calculate contribution metrics
        """
        self.total_discussions = self.user.discussions.count()
        self.total_comments = DiscussionComment.objects.filter(creator=self.user).count()
        
        # Calculate contribution score
        discussion_weight = 5
        comment_weight = 2
        
        self.contribution_score = (
            (self.total_discussions * discussion_weight) +
            (self.total_comments * comment_weight)
        )
        
        # Normalize score
        self.contribution_score = min(self.contribution_score / 100, 10)
        self.save()
        
        return self.contribution_score

    def __str__(self):
        return f"{self.user.username}'s Contribution Profile"
