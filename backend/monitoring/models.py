from django.db import models
from django.utils import timezone
from users.models import CustomUser
import uuid
import json

class SystemLog(models.Model):
    """
    Comprehensive system-wide logging
    """
    LOG_LEVELS = [
        ('DEBUG', 'Debug'),
        ('INFO', 'Information'),
        ('WARNING', 'Warning'),
        ('ERROR', 'Error'),
        ('CRITICAL', 'Critical')
    ]

    LOG_SOURCES = [
        ('AUTHENTICATION', 'Authentication'),
        ('DEPLOYMENT', 'Model Deployment'),
        ('COMMUNITY', 'Community'),
        ('MODEL_UPLOAD', 'Model Upload'),
        ('SYSTEM', 'System'),
        ('EXTERNAL_API', 'External API')
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Log Metadata
    timestamp = models.DateTimeField(default=timezone.now)
    level = models.CharField(max_length=20, choices=LOG_LEVELS, default='INFO')
    source = models.CharField(max_length=50, choices=LOG_SOURCES, default='SYSTEM')
    
    # Log Content
    message = models.TextField()
    details = models.JSONField(default=dict, blank=True)
    
    # Optional User Context
    user = models.ForeignKey(
        CustomUser, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True, 
        related_name='system_logs'
    )
    
    # Request Context
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(null=True, blank=True)
    
    class Meta:
        indexes = [
            models.Index(fields=['timestamp', 'level', 'source']),
            models.Index(fields=['user', 'timestamp']),
        ]
    
    @classmethod
    def log(
        cls, 
        message, 
        level='INFO', 
        source='SYSTEM', 
        details=None, 
        user=None, 
        ip_address=None, 
        user_agent=None
    ):
        """
        Centralized logging method
        """
        return cls.objects.create(
            message=message,
            level=level,
            source=source,
            details=details or {},
            user=user,
            ip_address=ip_address,
            user_agent=user_agent
        )
    
    def __str__(self):
        return f"{self.source} - {self.level}: {self.message[:50]}"

class AuditTrail(models.Model):
    """
    Detailed audit trail for tracking user and system actions
    """
    ACTION_TYPES = [
        ('CREATE', 'Create'),
        ('UPDATE', 'Update'),
        ('DELETE', 'Delete'),
        ('LOGIN', 'Login'),
        ('LOGOUT', 'Logout'),
        ('ACCESS', 'Access')
    ]

    RESOURCE_TYPES = [
        ('USER', 'User'),
        ('MODEL', 'AI Model'),
        ('DEPLOYMENT', 'Model Deployment'),
        ('DISCUSSION', 'Discussion'),
        ('COMMENT', 'Comment')
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Action Details
    timestamp = models.DateTimeField(default=timezone.now)
    action_type = models.CharField(max_length=20, choices=ACTION_TYPES)
    resource_type = models.CharField(max_length=50, choices=RESOURCE_TYPES)
    resource_id = models.UUIDField()
    
    # User Context
    user = models.ForeignKey(
        CustomUser, 
        on_delete=models.SET_NULL, 
        null=True, 
        related_name='audit_trails'
    )
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    
    # Change Details
    changes = models.JSONField(default=dict, blank=True)
    description = models.TextField(blank=True)

    class Meta:
        indexes = [
            models.Index(fields=['timestamp', 'action_type', 'resource_type']),
            models.Index(fields=['user', 'timestamp']),
            models.Index(fields=['resource_type', 'resource_id']),
        ]
    
    @classmethod
    def log_action(
        cls,
        action_type,
        resource_type,
        resource_id,
        user,
        changes=None,
        description='',
        ip_address=None
    ):
        """
        Record an audit trail entry
        """
        return cls.objects.create(
            action_type=action_type,
            resource_type=resource_type,
            resource_id=resource_id,
            user=user,
            changes=changes or {},
            description=description,
            ip_address=ip_address
        )
    
    def __str__(self):
        return f"{self.action_type} - {self.resource_type} by {self.user}"

class PerformanceMetric(models.Model):
    """
    Track system and model performance metrics
    """
    METRIC_TYPES = [
        ('CPU_USAGE', 'CPU Usage'),
        ('MEMORY_USAGE', 'Memory Usage'),
        ('NETWORK_LATENCY', 'Network Latency'),
        ('MODEL_INFERENCE_TIME', 'Model Inference Time'),
        ('API_RESPONSE_TIME', 'API Response Time'),
        ('DATABASE_QUERY_TIME', 'Database Query Time'),
        ('CACHE_HIT_RATE', 'Cache Hit Rate')
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    timestamp = models.DateTimeField(default=timezone.now)
    metric_type = models.CharField(max_length=50, choices=METRIC_TYPES)
    value = models.FloatField()
    
    # Context
    user = models.ForeignKey(
        CustomUser, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True, 
        related_name='performance_metrics'
    )
    resource_id = models.UUIDField(null=True, blank=True)
    resource_type = models.CharField(max_length=50, null=True, blank=True)
    additional_context = models.JSONField(default=dict, blank=True)

    class Meta:
        indexes = [
            models.Index(fields=['timestamp', 'metric_type']),
            models.Index(fields=['resource_type', 'resource_id']),
        ]
    
    @classmethod
    def record_metric(
        cls, 
        metric_type, 
        value, 
        user=None, 
        resource_id=None, 
        resource_type=None, 
        additional_context=None
    ):
        """
        Record a performance metric
        """
        return cls.objects.create(
            metric_type=metric_type,
            value=value,
            user=user,
            resource_id=resource_id,
            resource_type=resource_type,
            additional_context=additional_context or {}
        )
    
    def __str__(self):
        return f"{self.metric_type}: {self.value}"
