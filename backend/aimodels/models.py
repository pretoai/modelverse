import uuid
from django.db import models
from django.core.validators import FileExtensionValidator
from users.models import CustomUser
from django.utils import timezone

class AIModel(models.Model):
    """Represents an AI model in the discovery platform"""
    INTEGRATION_CHOICES = [
        ('GITHUB', 'GitHub Repository'),
        ('HUGGINGFACE', 'Hugging Face'),
        ('DIRECT_UPLOAD', 'Direct Upload')
    ]
    
    LICENSE_CHOICES = [
        ('MIT', 'MIT License'),
        ('APACHE', 'Apache License'),
        ('GPL', 'GNU General Public License'),
        ('BSD', 'BSD License'),
        ('PROPRIETARY', 'Proprietary')
    ]
    
    VISIBILITY_CHOICES = [
        ('public', 'Public'),
        ('private', 'Private')
    ]

    MODEL_TYPE_CHOICES = [
        ('text-generation', 'Text Generation'),
        ('image-generation', 'Image Generation'),
        ('text-to-image', 'Text to Image'),
        ('image-to-text', 'Image to Text'),
        ('classification', 'Classification'),
        ('translation', 'Translation'),
        ('other', 'Other')
    ]

    FRAMEWORK_CHOICES = [
        ('pytorch', 'PyTorch'),
        ('tensorflow', 'TensorFlow'),
        ('jax', 'JAX'),
        ('other', 'Other')
    ]

    # Basic Information
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    description = models.TextField()
    creator = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='models')
    tags = models.JSONField(default=list)
    
    # Model Details
    model_type = models.CharField(max_length=50, choices=MODEL_TYPE_CHOICES)
    framework = models.CharField(max_length=50, choices=FRAMEWORK_CHOICES)
    integration_type = models.CharField(max_length=20, choices=INTEGRATION_CHOICES)
    repository_url = models.URLField(blank=True, null=True)
    license_type = models.CharField(max_length=20, choices=LICENSE_CHOICES)
    
    # Technical Details
    model_architecture = models.TextField(blank=True, null=True)
    input_format = models.JSONField(default=dict)
    output_format = models.JSONField(default=dict)
    model_size = models.BigIntegerField(default=0)  # in bytes
    training_time = models.IntegerField(default=0)  # in minutes
    accuracy = models.FloatField(null=True, blank=True)
    
    # Documentation
    intended_use = models.TextField(blank=True, null=True)
    limitations = models.TextField(blank=True, null=True)
    training_data = models.TextField(blank=True, null=True)
    paper_url = models.URLField(blank=True, null=True)
    arxiv_id = models.CharField(max_length=50, blank=True, null=True)
    
    # Stats & Metrics
    likes = models.IntegerField(default=0)
    downloads = models.IntegerField(default=0)
    views = models.IntegerField(default=0)
    rating = models.FloatField(default=0.0)
    total_ratings = models.IntegerField(default=0)
    
    # Version Control
    version = models.CharField(max_length=50, default='1.0.0')
    is_latest_version = models.BooleanField(default=True)
    
    # Status & Visibility
    is_public = models.BooleanField(default=True)
    is_verified = models.BooleanField(default=False)
    status = models.CharField(max_length=50, default='active')
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['name']),
            models.Index(fields=['model_type']),
            models.Index(fields=['framework']),
            models.Index(fields=['created_at']),
            models.Index(fields=['rating']),
        ]
    
    def __str__(self):
        return self.name

    def update_rating(self):
        """Update the average rating of the model"""
        ratings = self.ratings.all()
        if ratings:
            self.rating = sum(r.rating for r in ratings) / len(ratings)
            self.total_ratings = len(ratings)
            self.save()

class ModelVersion(models.Model):
    """Tracks different versions of an AI model"""
    model = models.ForeignKey(AIModel, on_delete=models.CASCADE, related_name='versions')
    version_number = models.CharField(max_length=50)
    changelog = models.TextField(blank=True)
    release_notes = models.TextField(blank=True)
    release_date = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)
    download_count = models.IntegerField(default=0)
    model_file = models.FileField(
        upload_to='model_versions/', 
        validators=[FileExtensionValidator(['pt', 'pth', 'h5', 'pkl', 'onnx', 'safetensors'])]
    )
    checksum = models.CharField(max_length=64, blank=True)  # SHA-256 hash
    file_size = models.BigIntegerField(default=0)  # in bytes
    
    class Meta:
        ordering = ['-release_date']
        unique_together = ['model', 'version_number']
    
    def __str__(self):
        return f"{self.model.name} v{self.version_number}"

class ModelPerformanceMetric(models.Model):
    """Stores performance metrics for models"""
    model = models.ForeignKey(AIModel, on_delete=models.CASCADE, related_name='performance_metrics')
    metric_name = models.CharField(max_length=100)
    metric_value = models.FloatField()
    dataset_name = models.CharField(max_length=255)
    evaluation_date = models.DateTimeField(auto_now_add=True)
    details = models.JSONField(default=dict)
    
    class Meta:
        ordering = ['-evaluation_date']
    
    def __str__(self):
        return f"{self.model.name} - {self.metric_name}: {self.metric_value}"

class ModelUploadValidation(models.Model):
    """Tracks validation status of uploaded models"""
    model = models.OneToOneField(AIModel, on_delete=models.CASCADE, related_name='validation')
    is_validated = models.BooleanField(default=False)
    validation_date = models.DateTimeField(null=True, blank=True)
    validated_by = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True, related_name='validations')
    validation_notes = models.TextField(blank=True)
    security_scan_status = models.CharField(max_length=50, default='pending')
    content_review_status = models.CharField(max_length=50, default='pending')
    
    def __str__(self):
        return f"{self.model.name} - Validation Status: {'Validated' if self.is_validated else 'Pending'}"
