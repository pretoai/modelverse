from django.db import models
from django.utils import timezone
from django.core.validators import MinValueValidator, MaxValueValidator

from users.models import CustomUser
from aimodels.models import AIModel
import uuid
import json

class DeploymentConfiguration(models.Model):
    """
    Comprehensive model deployment configuration
    """
    DEPLOYMENT_TYPES = [
        ('LOCAL', 'Local Deployment'),
        ('CLOUD_AWS', 'AWS Cloud'),
        ('CLOUD_GCP', 'Google Cloud'),
        ('CLOUD_AZURE', 'Azure Cloud'),
        ('EDGE', 'Edge Deployment'),
        ('SERVERLESS', 'Serverless')
    ]

    CLOUD_PROVIDERS = [
        ('AWS', 'Amazon Web Services'),
        ('GCP', 'Google Cloud Platform'),
        ('AZURE', 'Microsoft Azure')
    ]

    INSTANCE_TYPES = [
        ('CPU', 'CPU Instance'),
        ('GPU', 'GPU Instance'),
        ('TPU', 'TPU Instance')
    ]

    DEPLOYMENT_STATUS = [
        ('PENDING', 'Pending'),
        ('IN_PROGRESS', 'In Progress'),
        ('DEPLOYED', 'Deployed'),
        ('FAILED', 'Failed'),
        ('TERMINATED', 'Terminated')
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Model and User Associations
    model = models.ForeignKey(AIModel, on_delete=models.CASCADE, related_name='deployments')
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='model_deployments')
    
    # Deployment Configuration
    deployment_type = models.CharField(max_length=20, choices=DEPLOYMENT_TYPES, default='LOCAL')
    cloud_provider = models.CharField(max_length=20, choices=CLOUD_PROVIDERS, null=True, blank=True)
    instance_type = models.CharField(max_length=20, choices=INSTANCE_TYPES, default='CPU')
    
    # Deployment Details
    name = models.CharField(max_length=255, unique=True)
    description = models.TextField(blank=True, null=True)
    
    # Configuration Parameters
    config_params = models.JSONField(default=dict, blank=True)
    
    # Deployment Status
    status = models.CharField(max_length=20, choices=DEPLOYMENT_STATUS, default='PENDING')
    
    # Performance and Resource Tracking
    cpu_allocation = models.FloatField(
        validators=[MinValueValidator(0), MaxValueValidator(100)], 
        default=10
    )
    memory_allocation_mb = models.IntegerField(
        validators=[MinValueValidator(0)], 
        default=1024
    )
    gpu_count = models.IntegerField(
        validators=[MinValueValidator(0), MaxValueValidator(8)], 
        default=0
    )
    
    # Networking and Access
    public_endpoint = models.URLField(blank=True, null=True)
    api_key = models.UUIDField(default=uuid.uuid4, editable=False)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    deployed_at = models.DateTimeField(null=True, blank=True)
    
    def generate_new_api_key(self):
        """
        Generate a new API key for the deployment
        """
        self.api_key = uuid.uuid4()
        self.save()
        return self.api_key
    
    def update_deployment_status(self, new_status):
        """
        Update deployment status with additional validation
        """
        if new_status in dict(self.DEPLOYMENT_STATUS):
            self.status = new_status
            if new_status == 'DEPLOYED':
                self.deployed_at = timezone.now()
            self.save()
        
    def __str__(self):
        return f"{self.model.name} - {self.name} Deployment"

class DeploymentLog(models.Model):
    """
    Detailed logging for model deployments
    """
    LOG_LEVELS = [
        ('INFO', 'Information'),
        ('WARNING', 'Warning'),
        ('ERROR', 'Error'),
        ('DEBUG', 'Debug')
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    deployment = models.ForeignKey(DeploymentConfiguration, on_delete=models.CASCADE, related_name='logs')
    
    timestamp = models.DateTimeField(auto_now_add=True)
    level = models.CharField(max_length=10, choices=LOG_LEVELS, default='INFO')
    message = models.TextField()
    
    # Optional additional context
    context = models.JSONField(default=dict, blank=True)
    
    @classmethod
    def log(cls, deployment, message, level='INFO', context=None):
        """
        Centralized logging method for deployments
        """
        return cls.objects.create(
            deployment=deployment,
            message=message,
            level=level,
            context=context or {}
        )
    
    def __str__(self):
        return f"{self.deployment.name} - {self.level} Log"

class ModelInferenceRequest(models.Model):
    """
    Track model inference requests
    """
    REQUEST_STATUS = [
        ('PENDING', 'Pending'),
        ('PROCESSING', 'Processing'),
        ('COMPLETED', 'Completed'),
        ('FAILED', 'Failed')
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    deployment = models.ForeignKey(DeploymentConfiguration, on_delete=models.CASCADE, related_name='inference_requests')
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='model_inferences')
    
    # Request Details
    input_data = models.JSONField()
    output_data = models.JSONField(null=True, blank=True)
    
    status = models.CharField(max_length=20, choices=REQUEST_STATUS, default='PENDING')
    
    # Performance Metrics
    processing_time_ms = models.IntegerField(null=True, blank=True)
    tokens_consumed = models.IntegerField(default=0)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    def update_inference_result(self, output_data, status='COMPLETED'):
        """
        Update inference request with results
        """
        self.output_data = output_data
        self.status = status
        self.completed_at = timezone.now()
        self.save()
        
    def __str__(self):
        return f"Inference Request for {self.deployment.name}"
