from rest_framework import serializers
from aimodels.models import AIModel
from .models import TestHistory

class ModelMetadataSerializer(serializers.ModelSerializer):
    """Serializer for model metadata"""
    input_type = serializers.CharField(source='metadata.input_type')
    output_type = serializers.CharField(source='metadata.output_type')
    max_input_size = serializers.IntegerField(source='metadata.max_input_size')
    supported_formats = serializers.ListField(source='metadata.supported_formats')
    
    class Meta:
        model = AIModel
        fields = [
            'id',
            'name',
            'description',
            'version',
            'input_type',
            'output_type',
            'max_input_size',
            'supported_formats',
            'created_at',
            'updated_at'
        ]

class InferenceRequestSerializer(serializers.Serializer):
    """Serializer for model inference requests"""
    model_id = serializers.CharField()
    input = serializers.JSONField()
    
    def validate_input(self, value):
        """Validate input size"""
        input_size = len(str(value))
        if input_size > 1024 * 1024:  # 1MB limit
            raise serializers.ValidationError("Input size exceeds 1MB limit")
        return value

class PerformanceMetricsSerializer(serializers.Serializer):
    """Serializer for performance metrics"""
    latency_ms = serializers.FloatField()
    token_usage = serializers.DictField(required=False)
    confidence_score = serializers.FloatField(required=False)
    resource_usage = serializers.DictField(required=False)

class InferenceResultSerializer(serializers.Serializer):
    """Serializer for inference results"""
    output = serializers.JSONField()
    metrics = PerformanceMetricsSerializer()
    timestamp = serializers.DateTimeField()

class TestHistorySerializer(serializers.ModelSerializer):
    """Serializer for test history"""
    model_name = serializers.CharField(source='model.name', read_only=True)
    model_version = serializers.CharField(source='model.version', read_only=True)
    duration_ms = serializers.FloatField(read_only=True)
    
    class Meta:
        model = TestHistory
        fields = [
            'id',
            'model',
            'model_name',
            'model_version',
            'input_data',
            'output_data',
            'metrics',
            'created_at',
            'status',
            'error_message',
            'duration_ms'
        ]
        read_only_fields = ['user', 'created_at', 'status', 'error_message']
