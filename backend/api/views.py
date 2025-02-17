from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from rest_framework.throttling import UserRateThrottle, AnonRateThrottle
from django.conf import settings
import logging
from django.db.models import Count, Sum, Q
from django.core.cache import cache
from aimodels.models import AIModel
from users.models import CustomUser, UserActivity

logger = logging.getLogger(__name__)

# Create your views here.

class HealthCheckView(APIView):
    """
    Basic health check endpoint for monitoring system status
    """
    permission_classes = [permissions.AllowAny]
    throttle_classes = [UserRateThrottle, AnonRateThrottle]
    
    def get(self, request):
        return Response({
            'status': 'healthy',
            'version': settings.VERSION,
            'environment': settings.ENVIRONMENT
        })

class APIStatsView(APIView):
    """
    Provides high-level API usage statistics
    """
    permission_classes = [permissions.IsAdminUser]
    
    def get(self, request):
        try:
            # Placeholder for actual stats gathering
            stats = {
                'total_users': 0,  # Replace with actual query
                'total_models': 0,  # Replace with actual query
                'total_discussions': 0,  # Replace with actual query
                'api_calls_last_24h': 0  # Replace with actual tracking
            }
            return Response(stats)
        except Exception as e:
            logger.error(f"Error gathering API stats: {str(e)}")
            return Response({
                'error': 'Unable to retrieve stats'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class RateLimitExceededView(APIView):
    """
    Custom view for handling rate limit exceeded scenarios
    """
    permission_classes = [permissions.AllowAny]
    
    def get(self, request):
        return Response({
            'error': 'Rate limit exceeded. Please try again later.',
            'retry_after': 60  # Seconds to wait before next request
        }, status=status.HTTP_429_TOO_MANY_REQUESTS)

class APIDocumentationView(APIView):
    """
    Provides dynamic API documentation links and metadata
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        return Response({
            'swagger_url': '/swagger/',
            'redoc_url': '/redoc/',
            'current_version': settings.VERSION,
            'documentation_version': settings.DOCUMENTATION_VERSION,
            'contact_email': 'support@genaidiscovery.com'
        })

class WebhookReceiverView(APIView):
    """
    Generic webhook receiver for external service integrations
    """
    permission_classes = [permissions.IsAdminUser]
    
    def post(self, request):
        try:
            # Log incoming webhook data
            logger.info(f"Received webhook: {request.data}")
            
            # Placeholder for webhook processing logic
            return Response({
                'status': 'received',
                'message': 'Webhook processed successfully'
            }, status=status.HTTP_200_OK)
        except Exception as e:
            logger.error(f"Webhook processing error: {str(e)}")
            return Response({
                'error': 'Unable to process webhook'
            }, status=status.HTTP_400_BAD_REQUEST)

class HeroStatsView(APIView):
    """
    View to get platform-wide statistics for the hero section
    """
    CACHE_KEY = 'hero_stats'
    CACHE_TTL = 1800  # 30 minutes
    permission_classes = [permissions.AllowAny]  # Make this endpoint public

    def get(self, request):
        # Try to get stats from cache first
        cached_stats = cache.get(self.CACHE_KEY)
        if cached_stats:
            return Response(cached_stats)

        try:
            # Calculate fresh statistics
            total_models = AIModel.objects.count()
            active_contributors = CustomUser.objects.filter(
                models__isnull=False
            ).distinct().count()
            
            # Get total upvotes from user activities
            total_upvotes = UserActivity.objects.filter(
                activity_type='UPVOTE'
            ).count()

            # Get top rated model using upvote activities
            top_model = AIModel.objects.annotate(
                upvote_count=Count(
                    'activity_history',
                    filter=Q(activity_history__activity_type='UPVOTE')
                )
            ).order_by('-upvote_count', '-created_at').first()

            stats = {
                'total_models': total_models or 0,
                'active_contributors': active_contributors or 0,
                'total_upvotes': total_upvotes or 0,
                'top_rated_model': {
                    'id': str(top_model.id) if top_model else None,
                    'name': top_model.name if top_model else None,
                    'upvotes': getattr(top_model, 'upvote_count', 0) if top_model else 0,
                    'creator': top_model.creator.username if top_model else None
                } if top_model else None
            }

            # Cache the results
            cache.set(self.CACHE_KEY, stats, self.CACHE_TTL)

            return Response(stats)
        except Exception as e:
            logger.error(f"Error getting hero stats: {str(e)}")
            return Response(
                {'error': 'Failed to retrieve hero stats'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
