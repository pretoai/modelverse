from django.db import models
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError

User = get_user_model()

class Connection(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('accepted', 'Accepted'),
        ('blocked', 'Blocked'),
        ('muted', 'Muted'),
    )

    follower = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='following_connections'
    )
    following = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='follower_connections'
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('follower', 'following')
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.follower.username} -> {self.following.username} ({self.status})"

    def clean(self):
        if self.follower == self.following:
            raise ValidationError("Users cannot follow themselves")

    def save(self, *args, **kwargs):
        self.clean()
        super().save(*args, **kwargs)


class ConnectionMetrics(models.Model):
    """Stores metrics about the connection between two users"""
    connection = models.OneToOneField(
        Connection,
        on_delete=models.CASCADE,
        related_name='metrics'
    )
    shared_models = models.IntegerField(default=0)
    shared_verifications = models.IntegerField(default=0)
    last_interaction = models.DateTimeField(null=True, blank=True)
    interaction_count = models.IntegerField(default=0)

    def __str__(self):
        return f"Metrics for {self.connection}"


class ConnectionRequest(models.Model):
    """For handling follow requests when user's profile is private"""
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('accepted', 'Accepted'),
        ('rejected', 'Rejected'),
    )

    sender = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='sent_requests'
    )
    receiver = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='received_requests'
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    message = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('sender', 'receiver')
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.sender.username} -> {self.receiver.username} ({self.status})"

    def clean(self):
        if self.sender == self.receiver:
            raise ValidationError("Users cannot send requests to themselves")

    def save(self, *args, **kwargs):
        self.clean()
        super().save(*args, **kwargs)


class BlockedUser(models.Model):
    """Tracks blocked users"""
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='blocked_users'
    )
    blocked_user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='blocked_by_users'
    )
    reason = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'blocked_user')
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} blocked {self.blocked_user.username}"

    def clean(self):
        if self.user == self.blocked_user:
            raise ValidationError("Users cannot block themselves")

    def save(self, *args, **kwargs):
        self.clean()
        super().save(*args, **kwargs)
