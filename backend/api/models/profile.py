from django.db import models
from django.contrib.auth import get_user_model
from django.core.validators import URLValidator
from django.contrib.postgres.fields import ArrayField
from django.conf import settings
from django.utils import timezone

User = get_user_model()

class ContributorProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='profile')
    display_name = models.CharField(max_length=100)
    bio = models.TextField(max_length=500, blank=True)
    profile_picture = models.ImageField(upload_to='profile_pictures/', null=True, blank=True)
    location = models.CharField(max_length=100, blank=True)
    enterprise_company = models.CharField(max_length=100, blank=True)
    
    # Social links
    github_url = models.URLField(max_length=200, blank=True, validators=[URLValidator()])
    linkedin_url = models.URLField(max_length=200, blank=True, validators=[URLValidator()])
    twitter_url = models.URLField(max_length=200, blank=True, validators=[URLValidator()])
    website_url = models.URLField(max_length=200, blank=True, validators=[URLValidator()])
    
    # Stats and metadata
    contribution_count = models.IntegerField(default=0)
    total_upvotes = models.IntegerField(default=0)
    member_since = models.DateTimeField(auto_now_add=True)
    last_active = models.DateTimeField(auto_now=True)
    daily_streak = models.IntegerField(default=0)
    badges = models.ManyToManyField('Badge', related_name='users', blank=True)

    class Meta:
        db_table = 'contributor_profiles'

    def __str__(self):
        return f"{self.display_name} ({self.user.email})"

    def update_contribution_stats(self):
        """Update contribution statistics"""
        # Count discussions, replies, and model submissions
        self.contribution_count = (
            self.user.discussions.count() +
            self.user.replies.count() +
            self.user.model_submissions.count()
        )
        
        # Count total upvotes received
        discussion_upvotes = sum(d.upvote_count for d in self.user.discussions.all())
        reply_upvotes = sum(r.upvote_count for r in self.user.replies.all())
        self.total_upvotes = discussion_upvotes + reply_upvotes
        
        self.save()

class Badge(models.Model):
    CATEGORY_CHOICES = [
        ('contribution', 'Contribution'),
        ('engagement', 'Engagement'),
        ('achievement', 'Achievement'),
    ]

    name = models.CharField(max_length=100)
    description = models.TextField()
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    criteria = models.JSONField(default=dict, blank=True)  # Store badge earning criteria as JSON
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class UserBadge(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='badges')
    badge = models.ForeignKey(Badge, on_delete=models.CASCADE)
    earned_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'user_badges'
        unique_together = ('user', 'badge')

    def __str__(self):
        return f"{self.user.email} - {self.badge.name}"

class Engagement(models.Model):
    profile = models.ForeignKey(ContributorProfile, on_delete=models.CASCADE, related_name='engagements')
    date = models.DateField(default=timezone.now)
    discussions_created = models.IntegerField(default=0)
    replies_posted = models.IntegerField(default=0)
    upvotes_given = models.IntegerField(default=0)
    upvotes_received = models.IntegerField(default=0)

    class Meta:
        unique_together = ['profile', 'date']

    def __str__(self):
        return f"{self.profile.user.username}'s engagement on {self.date}"

    @property
    def total_contributions(self):
        return self.discussions_created + self.replies_posted

    @property
    def total_engagement(self):
        return self.upvotes_given + self.upvotes_received
