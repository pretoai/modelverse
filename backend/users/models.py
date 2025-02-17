from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils.translation import gettext_lazy as _
import uuid

class CustomUser(AbstractUser):
    """
    Extended User model with additional fields for the AI Discovery Platform
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(_('email address'), unique=True)
    is_email_verified = models.BooleanField(default=False)
    email_verification_token = models.CharField(max_length=64, null=True, blank=True)
    email_verification_token_expires_at = models.DateTimeField(null=True, blank=True)
    
    # Password reset fields
    password_reset_token = models.CharField(max_length=64, null=True, blank=True)
    password_reset_token_created = models.DateTimeField(null=True, blank=True)
    
    # Social auth fields
    google_id = models.CharField(max_length=255, null=True, blank=True)
    github_id = models.CharField(max_length=255, null=True, blank=True)
    avatar_url = models.URLField(max_length=1024, null=True, blank=True)
    
    # User stats
    experience_points = models.IntegerField(default=0)
    current_level = models.IntegerField(default=1)
    total_contributions = models.IntegerField(default=0)
    reputation_score = models.IntegerField(default=0)
    
    # Settings and preferences
    notification_preferences = models.JSONField(default=dict)
    ui_preferences = models.JSONField(default=dict)
    
    # OAuth Provider Information
    oauth_provider = models.CharField(max_length=50, blank=True, null=True)
    oauth_user_id = models.CharField(max_length=255, blank=True, null=True)

    # Enterprise Verification
    is_enterprise_verified = models.BooleanField(default=False)
    enterprise_company = models.CharField(max_length=255, blank=True, null=True)
    
    # Invite System
    invite_code = models.CharField(max_length=50, unique=True, blank=True, null=True)
    invited_by = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, related_name='invitees')

    groups = models.ManyToManyField(
        'auth.Group',
        related_name='custom_user_set'
    )
    user_permissions = models.ManyToManyField(
        'auth.Permission',
        related_name='custom_user_set'
    )
        
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']
    
    class Meta:
        indexes = [
            models.Index(fields=['email']),
            models.Index(fields=['google_id']),
            models.Index(fields=['github_id']),
        ]
        verbose_name = 'User'
        verbose_name_plural = 'Users'

    def __str__(self):
        return self.email
    
    def get_social_auth(self, provider):
        """Get social auth details for a provider"""
        from social_django.models import UserSocialAuth
        try:
            return UserSocialAuth.objects.get(user=self, provider=provider)
        except UserSocialAuth.DoesNotExist:
            return None
    
    def is_social_user(self):
        """Check if user has any social auth connections"""
        return bool(self.google_id or self.github_id)
    
    def update_from_social_data(self, provider, data):
        """Update user profile from social auth data"""
        if provider == 'google':
            self.google_id = data.get('sub')
            if not self.avatar_url:
                self.avatar_url = data.get('picture')
        elif provider == 'github':
            self.github_id = data.get('id')
            if not self.avatar_url:
                self.avatar_url = data.get('avatar_url')
        
        if not self.first_name:
            self.first_name = data.get('given_name', '')
        if not self.last_name:
            self.last_name = data.get('family_name', '')
        
        # Mark email as verified for social users
        if not self.is_email_verified:
            self.is_email_verified = True
        
        self.save()

    def update_trust_score(self, points):
        """
        Update user's trust score based on contributions and community interactions
        """
        self.reputation_score = min(max(self.reputation_score + points, 0), 100)
        self.save()
    
    def level_up(self):
        """
        Calculate and update user's level based on experience points
        """
        levels = {
            1: 0,
            2: 100,
            3: 250,
            4: 500,
            5: 1000
        }
        
        for level, threshold in sorted(levels.items(), reverse=True):
            if self.experience_points >= threshold:
                self.current_level = level
                break
        
        self.save()

class UserAchievement(models.Model):
    """
    Tracks individual user achievements and badges
    """
    BADGE_CATEGORIES = (
        ('CONTRIBUTOR', 'Contributor'),
        ('MODEL_UPLOAD', 'Model Upload'),
        ('COMMUNITY', 'Community'),
        ('ENTERPRISE', 'Enterprise')
    )
    
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='achievements')
    badge_name = models.CharField(max_length=100)
    badge_category = models.CharField(max_length=20, choices=BADGE_CATEGORIES)
    description = models.TextField(blank=True)
    date_earned = models.DateTimeField(auto_now_add=True)
    experience_points = models.IntegerField(default=0)
    
    def __str__(self):
        return f"{self.user.username} - {self.badge_name}"

class UserActivity(models.Model):
    """
    Model to track user activities for the dashboard
    """
    ACTIVITY_TYPES = [
        ('MODEL_CREATED', 'Model Created'),
        ('MODEL_UPDATED', 'Model Updated'),
        ('MODEL_DELETED', 'Model Deleted'),
        ('UPVOTE', 'Upvote'),
        ('INFERENCE_REQUESTED', 'Inference Requested'),
        ('PROFILE_UPDATED', 'Profile Updated'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='activity_history')
    activity_type = models.CharField(max_length=50, choices=ACTIVITY_TYPES)
    description = models.TextField()
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    model = models.ForeignKey('aimodels.AIModel', on_delete=models.CASCADE, related_name='activity_history', null=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'User Activity'
        verbose_name_plural = 'User Activities'

    def __str__(self):
        return f"{self.user.username} - {self.activity_type}"

    @classmethod
    def log_activity(cls, user, activity_type, description, metadata=None, model=None):
        """
        Helper method to log user activities
        """
        if metadata is None:
            metadata = {}
        
        activity = cls.objects.create(
            user=user,
            activity_type=activity_type,
            description=description,
            metadata=metadata,
            model=model
        )
        return activity

class InviteCode(models.Model):
    """
    Manages invite codes for platform access
    """
    code = models.CharField(max_length=50, unique=True)
    created_by = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    used_by = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True, related_name='used_invite')
    is_active = models.BooleanField(default=True)
    
    def __str__(self):
        return self.code
