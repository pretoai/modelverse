from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from django.conf import settings
import psutil
import time

class HealthCheckView(APIView):
    """
    Simple health check endpoint to verify API is running
    """
    permission_classes = []  # Allow unauthenticated access
    
    def get(self, request):
        return Response({
            'status': 'healthy',
            'version': settings.API_VERSION
        })

class APIStatsView(APIView):
    """
    Get API usage statistics and system metrics
    """
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        cpu_usage = psutil.cpu_percent()
        memory = psutil.virtual_memory()
        
        return Response({
            'system': {
                'cpu_usage': cpu_usage,
                'memory_usage': memory.percent,
                'memory_available': memory.available,
            },
            'api': {
                'uptime': time.time() - settings.START_TIME,
                'total_requests': settings.REQUEST_COUNT,
                'active_users': settings.ACTIVE_USERS,
            }
        })

class RateLimitExceededView(APIView):
    """
    Custom response for rate-limited requests
    """
    permission_classes = []
    
    def get(self, request):
        return Response({
            'error': 'Rate limit exceeded',
            'detail': 'Too many requests. Please try again later.'
        }, status=status.HTTP_429_TOO_MANY_REQUESTS)

class APIDocumentationView(APIView):
    """
    Serve API documentation
    """
    permission_classes = []
    
    def get(self, request):
        return Response({
            'openapi_url': settings.OPENAPI_URL,
            'redoc_url': settings.REDOC_URL,
            'swagger_url': settings.SWAGGER_URL
        })

class WebhookReceiverView(APIView):
    """
    Handle incoming webhooks from external services
    """
    permission_classes = []
    
    def post(self, request):
        # Process webhook data
        return Response({'status': 'received'})

class HeroStatsView(APIView):
    """
    Get platform statistics for the hero section
    """
    permission_classes = []
    
    def get(self, request):
        return Response({
            'total_models': 1000,
            'active_users': 500,
            'total_deployments': 2000,
            'successful_inferences': 1000000
        })
