from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from django.contrib.auth import user_logged_in, user_logged_out
from django.conf import settings
from .models import SystemLog, AuditTrail

@receiver(user_logged_in)
def log_user_login(sender, request, user, **kwargs):
    """Log user login events"""
    SystemLog.log(
        message=f"User {user.username} logged in",
        level='INFO',
        source='AUTHENTICATION',
        user=user,
        ip_address=request.META.get('REMOTE_ADDR'),
        user_agent=request.META.get('HTTP_USER_AGENT')
    )
    
    AuditTrail.log_action(
        action_type='LOGIN',
        resource_type='USER',
        resource_id=user.id,
        user=user,
        description=f"User {user.username} logged in",
        ip_address=request.META.get('REMOTE_ADDR')
    )

@receiver(user_logged_out)
def log_user_logout(sender, request, user, **kwargs):
    """Log user logout events"""
    if user:  # User might be None if session expired
        SystemLog.log(
            message=f"User {user.username} logged out",
            level='INFO',
            source='AUTHENTICATION',
            user=user,
            ip_address=request.META.get('REMOTE_ADDR'),
            user_agent=request.META.get('HTTP_USER_AGENT')
        )
        
        AuditTrail.log_action(
            action_type='LOGOUT',
            resource_type='USER',
            resource_id=user.id,
            user=user,
            description=f"User {user.username} logged out",
            ip_address=request.META.get('REMOTE_ADDR')
        )

# Add more signal handlers for other events you want to monitor
# For example: model creation, deletion, updates, etc.
