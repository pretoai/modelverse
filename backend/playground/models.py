from django.db import models
from django.contrib.auth import get_user_model
from aimodels.models import AIModel
import uuid

User = get_user_model()

class TestHistory(models.Model):
    """
    Store model test history with input, output, and performance metrics
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Relationships
    model = models.ForeignKey(
        AIModel,
        on_delete=models.CASCADE,
        related_name='test_history'
    )
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='test_history'
    )
    
    # Test Data
    input_data = models.JSONField(help_text="Input data used for testing")
    output_data = models.JSONField(help_text="Output data produced by the model")
    metrics = models.JSONField(help_text="Performance metrics for the test run")
    
    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ('SUCCESS', 'Success'),
            ('ERROR', 'Error'),
            ('TIMEOUT', 'Timeout')
        ],
        default='SUCCESS'
    )
    error_message = models.TextField(blank=True, null=True)
    
    # Indexing
    class Meta:
        ordering = ['-created_at']
        verbose_name_plural = 'Test Histories'
        indexes = [
            models.Index(fields=['created_at']),
            models.Index(fields=['user', 'model']),
            models.Index(fields=['status']),
        ]
    
    def __str__(self):
        return f"{self.model.name} - {self.user.username} - {self.created_at}"
    
    @property
    def duration_ms(self):
        """Get test duration in milliseconds"""
        try:
            return self.metrics.get('latency_ms', 0)
        except (AttributeError, KeyError):
            return 0
