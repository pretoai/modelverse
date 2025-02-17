from rest_framework import serializers
from .models import (
    DeploymentConfiguration, 
    DeploymentLog, 
    ModelInferenceRequest
)
from models.serializers import AIModelSerializer
from users.serializers import UserProfileSerializer

class DeploymentConfigurationSerializer(serializers.ModelSerializer):
    """
    Serializer for deployment configurations with advanced details
    """
    model = AIModelSerializer(read_only=True)
    user = UserProfileSerializer(read_only=True)
    
    # Computed Fields
    total_logs_count = serializers.SerializerMethodField()
    total_inference_requests = serializers.SerializerMethodField()
    
    class Meta:
        model = DeploymentConfiguration
        fields = [
            'id', 
            'model', 
            'user', 
            'name', 
            'description',
            'deployment_type', 
            'cloud_provider', 
            'instance_type',
            'status', 
            'cpu_allocation', 
            'memory_allocation_mb',
            'gpu_count',
            'public_endpoint',
            'created_at', 
            'updated_at', 
            'deployed_at',
            'total_logs_count',
            'total_inference_requests'
        ]
        read_only_fields = [
            'id', 
            'created_at', 
            'updated_at', 
            'deployed_at',
            'public_endpoint'
        ]
    
    def get_total_logs_count(self, obj):
        return obj.logs.count()
    
    def get_total_inference_requests(self, obj):
        return obj.inference_requests.count()

class DeploymentLogSerializer(serializers.ModelSerializer):
    """
    Serializer for deployment logs with detailed context
    """
    class Meta:
        model = DeploymentLog
        fields = [
            'id', 
            'deployment', 
            'timestamp', 
            'level', 
            'message', 
            'context'
        ]
        read_only_fields = ['id', 'timestamp']

class ModelInferenceRequestSerializer(serializers.ModelSerializer):
    """
    Serializer for model inference requests
    """
    deployment = DeploymentConfigurationSerializer(read_only=True)
    user = UserProfileSerializer(read_only=True)
    
    # Computed Fields
    processing_time = serializers.SerializerMethodField()
    
    class Meta:
        model = ModelInferenceRequest
        fields = [
            'id', 
            'deployment', 
            'user', 
            'input_data', 
            'output_data',
            'status', 
            'processing_time_ms',
            'tokens_consumed',
            'created_at', 
            'completed_at'
        ]
        read_only_fields = [
            'id', 
            'output_data', 
            'status', 
            'processing_time_ms',
            'tokens_consumed',
            'created_at', 
            'completed_at'
        ]
    
    def get_processing_time(self, obj):
        """
        Calculate processing time if completed
        """
        if obj.completed_at and obj.created_at:
            return int((obj.completed_at - obj.created_at).total_seconds() * 1000)
        return None

    def validate_input_data(self, value):
        """
        Validate input data structure
        """
        if not isinstance(value, dict):
            raise serializers.ValidationError("Input data must be a dictionary")
        return value
