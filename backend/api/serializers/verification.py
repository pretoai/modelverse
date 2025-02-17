from rest_framework import serializers
from ..models.verification import ModelVerificationRequest
from aimodels.serializers import AIModelSerializer
from users.serializers import UserSerializer

class ModelVerificationRequestSerializer(serializers.ModelSerializer):
    """Serializer for model verification requests"""
    model = AIModelSerializer(read_only=True)
    model_id = serializers.UUIDField(write_only=True)
    requester = UserSerializer(read_only=True)
    reviewer = UserSerializer(read_only=True)
    
    class Meta:
        model = ModelVerificationRequest
        fields = [
            'id',
            'model',
            'model_id',
            'requester',
            'reviewer',
            'status',
            'created_at',
            'updated_at',
            'model_description',
            'use_cases',
            'performance_metrics',
            'test_results',
            'review_notes',
            'rejection_reason',
            'review_date'
        ]
        read_only_fields = [
            'status',
            'created_at',
            'updated_at',
            'review_notes',
            'rejection_reason',
            'review_date'
        ]
    
    def validate_performance_metrics(self, value):
        """Validate performance metrics format"""
        required_fields = {'accuracy', 'precision', 'recall', 'f1_score'}
        if not all(field in value for field in required_fields):
            raise serializers.ValidationError(
                f'Performance metrics must include all of: {", ".join(required_fields)}'
            )
        return value
    
    def validate_test_results(self, value):
        """Validate test results format"""
        required_fields = {'test_cases', 'passed', 'failed', 'execution_time'}
        if not all(field in value for field in required_fields):
            raise serializers.ValidationError(
                f'Test results must include all of: {", ".join(required_fields)}'
            )
        return value

class VerifiedModelSerializer(serializers.ModelSerializer):
    """Serializer for verified models"""
    model = AIModelSerializer()
    reviewer = UserSerializer()
    
    class Meta:
        model = ModelVerificationRequest
        fields = [
            'id',
            'model',
            'reviewer',
            'review_date',
            'review_notes',
            'performance_metrics'
        ]

class VerificationRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = ModelVerificationRequest
        fields = [
            'id',
            'model_link',
            'requester',
            'reviewer',
            'status',
            'created_at',
            'reviewed_at',
            'rejection_reason',
        ]
        read_only_fields = [
            'id',
            'requester',
            'reviewer',
            'status',
            'created_at',
            'reviewed_at',
            'rejection_reason',
        ]

    def validate_model_link(self, value):
        """
        Validate that the model link is unique for pending requests
        """
        existing_request = ModelVerificationRequest.objects.filter(
            model_link=value,
            status='pending'
        ).first()

        if existing_request and (not self.instance or self.instance.id != existing_request.id):
            raise serializers.ValidationError("A verification request for this model is already pending")
        
        return value
