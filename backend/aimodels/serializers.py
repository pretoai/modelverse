from rest_framework import serializers
from .models import AIModel, ModelPerformanceMetric, ModelVersion, ModelUploadValidation
from users.serializers import UserSerializer
from django.utils import timezone

class ModelPerformanceMetricSerializer(serializers.ModelSerializer):
    class Meta:
        model = ModelPerformanceMetric
        fields = [
            'id', 'metric_name', 'metric_value', 'dataset_name',
            'evaluation_date', 'details'
        ]

class ModelVersionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ModelVersion
        fields = [
            'id', 'version_number', 'changelog', 'release_notes',
            'release_date', 'is_active', 'download_count', 'model_file',
            'checksum', 'file_size'
        ]

class ModelUploadValidationSerializer(serializers.ModelSerializer):
    validated_by = UserSerializer(read_only=True)
    
    class Meta:
        model = ModelUploadValidation
        fields = [
            'id', 'is_validated', 'validation_date', 'validated_by',
            'validation_notes', 'security_scan_status', 'content_review_status'
        ]

class AIModelSerializer(serializers.ModelSerializer):
    creator = UserSerializer(read_only=True)
    performance_metrics = ModelPerformanceMetricSerializer(many=True, read_only=True)
    versions = ModelVersionSerializer(many=True, read_only=True)
    validation = ModelUploadValidationSerializer(read_only=True)
    latest_version = serializers.SerializerMethodField()
    total_downloads = serializers.SerializerMethodField()
    
    class Meta:
        model = AIModel
        fields = [
            # Basic Information
            'id', 'name', 'description', 'creator', 'tags',
            
            # Model Details
            'model_type', 'framework', 'integration_type',
            'repository_url', 'license_type',
            
            # Technical Details
            'model_architecture', 'input_format', 'output_format',
            'model_size', 'training_time', 'accuracy',
            
            # Documentation
            'intended_use', 'limitations', 'training_data',
            'paper_url', 'arxiv_id',
            
            # Stats & Metrics
            'likes', 'downloads', 'views', 'rating',
            'total_ratings', 'total_downloads',
            
            # Version Control
            'version', 'is_latest_version', 'latest_version',
            
            # Status & Visibility
            'is_public', 'is_verified', 'status',
            
            # Timestamps
            'created_at', 'updated_at',
            
            # Related Data
            'performance_metrics', 'versions', 'validation'
        ]
        read_only_fields = [
            'id', 'creator', 'likes', 'downloads', 'views',
            'rating', 'total_ratings', 'created_at', 'updated_at',
            'is_verified', 'total_downloads'
        ]

    def get_latest_version(self, obj):
        latest = obj.versions.order_by('-release_date').first()
        if latest:
            return ModelVersionSerializer(latest).data
        return None

    def get_total_downloads(self, obj):
        return obj.downloads + sum(version.download_count for version in obj.versions.all())

class ModelUploadSerializer(serializers.ModelSerializer):
    """Serializer specifically for model uploads with additional validation"""
    performance_metrics = ModelPerformanceMetricSerializer(many=True, required=False)
    
    class Meta:
        model = AIModel
        fields = [
            'name', 'description', 'model_type', 'framework',
            'integration_type', 'repository_url', 'license_type',
            'model_architecture', 'input_format', 'output_format',
            'intended_use', 'limitations', 'training_data',
            'paper_url', 'arxiv_id', 'tags', 'is_public',
            'performance_metrics'
        ]

    def create(self, validated_data):
        performance_metrics = validated_data.pop('performance_metrics', [])
        validated_data['creator'] = self.context['request'].user
        model = AIModel.objects.create(**validated_data)
        
        for metric in performance_metrics:
            ModelPerformanceMetric.objects.create(model=model, **metric)
        
        # Create initial validation record
        ModelUploadValidation.objects.create(model=model)
        
        return model

class TrendingModelSerializer(serializers.ModelSerializer):
    creator_name = serializers.CharField(source='creator.username', read_only=True)
    trending_score = serializers.SerializerMethodField()
    performance_summary = serializers.SerializerMethodField()
    badges = serializers.SerializerMethodField()
    
    class Meta:
        model = AIModel
        fields = [
            'id', 'name', 'description', 'model_type', 'framework',
            'creator_name', 'rating', 'downloads', 'views',
            'trending_score', 'performance_summary', 'badges',
            'created_at', 'updated_at'
        ]

    def get_trending_score(self, obj):
        # Calculate trending score based on recent activity
        time_factor = (timezone.now() - obj.created_at).days
        if time_factor == 0:
            time_factor = 1
        
        return (obj.views + obj.downloads * 2 + obj.likes * 3) / time_factor

    def get_performance_summary(self, obj):
        metrics = obj.performance_metrics.all()
        if not metrics:
            return None
        
        return {
            'accuracy': obj.accuracy,
            'metrics_count': len(metrics),
            'latest_evaluation': metrics.latest('evaluation_date').evaluation_date
        }

    def get_badges(self, obj):
        badges = []
        if obj.is_verified:
            badges.append('verified')
        if obj.downloads > 1000:
            badges.append('popular')
        if obj.rating >= 4.5:
            badges.append('highly_rated')
        if (timezone.now() - obj.created_at).days <= 7:
            badges.append('new')
        return badges
