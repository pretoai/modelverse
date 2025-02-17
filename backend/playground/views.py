from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.db.models import Q

from aimodels.models import AIModel
from .models import TestHistory
from .serializers import (
    ModelMetadataSerializer,
    InferenceRequestSerializer,
    InferenceResultSerializer,
    TestHistorySerializer
)
from .services.inference_service import InferenceService
from .services.metrics_service import MetricsService

class PlaygroundViewSet(viewsets.ViewSet):
    """
    ViewSet for model playground functionality
    """
    permission_classes = [IsAuthenticated]
    
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.inference_service = InferenceService()
        self.metrics_service = MetricsService()

    @action(detail=False, methods=['GET'])
    def models(self, request):
        """Get list of available models for playground"""
        # Get query parameters
        search = request.query_params.get('search', '')
        sort_by = request.query_params.get('sort', '-created_at')
        
        # Filter active models
        models = AIModel.objects.filter(is_active=True)
        
        # Apply search if provided
        if search:
            models = models.filter(
                Q(name__icontains=search) |
                Q(description__icontains=search)
            )
        
        # Apply sorting
        if sort_by.startswith('-'):
            models = models.order_by(sort_by)
        else:
            models = models.order_by(f'-{sort_by}')
        
        serializer = ModelMetadataSerializer(models, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['GET'])
    def model_metadata(self, request, pk=None):
        """Get detailed metadata for a specific model"""
        model = get_object_or_404(AIModel, pk=pk, is_active=True)
        serializer = ModelMetadataSerializer(model)
        return Response(serializer.data)

    @action(detail=False, methods=['POST'])
    def run(self, request):
        """Run model inference"""
        serializer = InferenceRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        try:
            # Get model and validate input
            model = get_object_or_404(
                AIModel, 
                pk=serializer.validated_data['model_id'],
                is_active=True
            )

            # Run inference
            start_time = timezone.now()
            output = self.inference_service.run_inference(
                model,
                serializer.validated_data['input']
            )
            end_time = timezone.now()

            # Calculate metrics
            metrics = self.metrics_service.calculate_metrics(
                model,
                serializer.validated_data['input'],
                output,
                start_time,
                end_time
            )

            # Save to history
            history = TestHistory.objects.create(
                model=model,
                user=request.user,
                input_data=serializer.validated_data['input'],
                output_data=output,
                metrics=metrics,
                status='SUCCESS'
            )

            result = {
                'output': output,
                'metrics': metrics,
                'timestamp': end_time.isoformat()
            }
            
            return Response(InferenceResultSerializer(result).data)

        except Exception as e:
            # Save error to history
            TestHistory.objects.create(
                model=model,
                user=request.user,
                input_data=serializer.validated_data['input'],
                output_data={},
                metrics={},
                status='ERROR',
                error_message=str(e)
            )
            
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class TestHistoryViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for viewing test history
    """
    permission_classes = [IsAuthenticated]
    serializer_class = TestHistorySerializer
    filterset_fields = ['model', 'status']
    search_fields = ['model__name', 'error_message']
    ordering_fields = ['created_at', 'duration_ms']
    ordering = ['-created_at']

    def get_queryset(self):
        """Get test history for the current user"""
        return TestHistory.objects.filter(user=self.request.user)
    
    @action(detail=False, methods=['GET'])
    def summary(self, request):
        """Get summary of test history"""
        queryset = self.get_queryset()
        
        total_tests = queryset.count()
        successful_tests = queryset.filter(status='SUCCESS').count()
        error_tests = queryset.filter(status='ERROR').count()
        timeout_tests = queryset.filter(status='TIMEOUT').count()
        
        return Response({
            'total_tests': total_tests,
            'successful_tests': successful_tests,
            'error_tests': error_tests,
            'timeout_tests': timeout_tests,
            'success_rate': (successful_tests / total_tests * 100) if total_tests > 0 else 0
        })
