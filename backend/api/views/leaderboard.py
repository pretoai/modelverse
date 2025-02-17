from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status
from django.db.models import Count, Avg, Q, F, Value, IntegerField
from django.db.models.functions import Coalesce
from django.utils import timezone
from django.core.cache import cache
import logging

from ..models.leaderboard import Leaderboard, ContributorStats, ModelEngagement
from ..serializers.leaderboard import LeaderboardSerializer, ContributorStatsSerializer, ModelEngagementSerializer
from aimodels.models import AIModel
from users.models import CustomUser
from community.models import ModelRating, Discussion

logger = logging.getLogger(__name__)

CACHE_TTL = 3600  # 1 hour

class CacheMixin:
    """Mixin to handle caching logic for leaderboard views"""
    CACHE_TTL = 3600  # 1 hour cache

    def get_cache_key(self, request, sort_by, page, limit):
        return f"leaderboard_{self.__class__.__name__}:{sort_by}:{page}:{limit}"

    def get_cached_data(self, cache_key):
        try:
            return cache.get(cache_key)
        except Exception as e:
            logger.warning(f"Cache error in {self.__class__.__name__}: {str(e)}")
            return None

    def set_cached_data(self, cache_key, data):
        try:
            cache.set(cache_key, data, self.CACHE_TTL)
        except Exception as e:
            logger.warning(f"Cache set error in {self.__class__.__name__}: {str(e)}")

class LeaderboardView(CacheMixin, APIView):
    """API View for managing leaderboards"""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        """Get all active leaderboards"""
        leaderboards = Leaderboard.objects.filter(is_active=True)
        serializer = LeaderboardSerializer(leaderboards, many=True)
        return Response(serializer.data)

    def post(self, request):
        """Create a new leaderboard"""
        if not request.user.is_staff:
            return Response({"error": "Only staff members can create leaderboards"}, 
                          status=status.HTTP_403_FORBIDDEN)
        
        serializer = LeaderboardSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class ContributorLeaderboardView(CacheMixin, APIView):
    """API View for contributor leaderboard with enhanced sorting and filtering"""
    permission_classes = [permissions.IsAuthenticated]

    VALID_SORT_FIELDS = {
        'total_contributions': '-total_contributions',
        'discussions': '-discussion_count',
        'comments': '-comment_count',
        'models': '-model_count',
        'ratings': '-rating_count',
        'reputation': '-reputation_score',
        'upvotes_received': '-total_upvotes_received'
    }

    def get_time_filter(self, time_period):
        now = timezone.now()
        if time_period == 'week':
            return now - timezone.timedelta(weeks=1)
        elif time_period == 'month':
            return now - timezone.timedelta(days=30)
        elif time_period == 'year':
            return now - timezone.timedelta(days=365)
        return None

    def get(self, request):
        # Pagination parameters
        page = int(request.query_params.get('page', 1))
        limit = min(int(request.query_params.get('limit', 10)), 50)  # Max 50 items
        
        # Sorting and filtering
        sort_by = request.query_params.get('sort_by', 'total_contributions')
        time_period = request.query_params.get('time_period')  # week, month, year, all
        contribution_type = request.query_params.get('contribution_type')  # discussions, comments, models, ratings
        
        # Validate sort field
        if sort_by not in self.VALID_SORT_FIELDS:
            return Response(
                {"error": f"Invalid sort_by. Must be one of: {', '.join(self.VALID_SORT_FIELDS.keys())}"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Build cache key
        cache_key = f"contributor_leaderboard:{sort_by}:{time_period}:{contribution_type}:{page}:{limit}"
        cached_data = self.get_cached_data(cache_key)
        if cached_data:
            return Response(cached_data)

        try:
            # Base queryset
            queryset = ContributorStats.objects.all()
            
            # Apply time period filter
            if time_period:
                start_date = self.get_time_filter(time_period)
                if start_date:
                    queryset = queryset.filter(last_contribution__gte=start_date)
            
            # Apply contribution type filter
            if contribution_type:
                if contribution_type == 'discussions':
                    queryset = queryset.filter(discussion_count__gt=0)
                elif contribution_type == 'comments':
                    queryset = queryset.filter(comment_count__gt=0)
                elif contribution_type == 'models':
                    queryset = queryset.filter(model_count__gt=0)
                elif contribution_type == 'ratings':
                    queryset = queryset.filter(rating_count__gt=0)
            
            # Calculate total before pagination
            total_items = queryset.count()
            total_pages = (total_items + limit - 1) // limit
            
            # Apply sorting and pagination
            start = (page - 1) * limit
            end = start + limit
            
            contributors = queryset.order_by(self.VALID_SORT_FIELDS[sort_by])[start:end]
            
            # Serialize data
            serializer = ContributorStatsSerializer(contributors, many=True)
            data = {
                'results': serializer.data,
                'pagination': {
                    'current_page': page,
                    'total_pages': total_pages,
                    'page_size': limit,
                    'total_items': total_items
                },
                'filters': {
                    'sort_by': sort_by,
                    'time_period': time_period,
                    'contribution_type': contribution_type
                }
            }
            
            self.set_cached_data(cache_key, data)
            return Response(data)
            
        except Exception as e:
            logger.error(f"Error in ContributorLeaderboardView: {str(e)}")
            return Response({"error": "Internal server error"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class ModelLeaderboardView(CacheMixin, APIView):
    """API View for model leaderboard with enhanced metrics and filtering"""
    permission_classes = [permissions.IsAuthenticated]
    
    VALID_SORT_FIELDS = {
        'rating': '-weighted_rating',
        'downloads': '-download_count',
        'engagement': '-engagement_score',
        'recent': '-last_activity',
        'trending': '-trending_score'
    }

    def calculate_weighted_rating(self):
        """Calculate weighted rating using Bayesian average"""
        from django.db.models import ExpressionWrapper, FloatField
        
        # Get global rating stats
        global_stats = ModelRating.objects.aggregate(
            avg_rating=Avg('rating'),
            total_ratings=Count('id')
        )
        
        min_ratings = 10  # Minimum ratings required for reliable score
        C = global_stats['avg_rating'] or 0  # Prior mean rating
        m = min_ratings  # Minimum ratings required
        
        # Calculate weighted rating
        return ExpressionWrapper(
            (F('total_ratings') * F('average_rating') + m * C) / (F('total_ratings') + m),
            output_field=FloatField()
        )

    def calculate_trending_score(self):
        """Calculate trending score based on recent activity"""
        from django.db.models import ExpressionWrapper, FloatField
        
        now = timezone.now()
        week_ago = now - timezone.timedelta(weeks=1)
        
        return ExpressionWrapper(
            (F('recent_views') * 0.4 +
             F('recent_downloads') * 0.3 +
             F('recent_ratings') * 0.2 +
             F('recent_comments') * 0.1),
            output_field=FloatField()
        )

    def get(self, request):
        # Pagination parameters
        page = int(request.query_params.get('page', 1))
        limit = min(int(request.query_params.get('limit', 10)), 50)
        
        # Sorting and filtering
        sort_by = request.query_params.get('sort_by', 'rating')
        category = request.query_params.get('category')
        min_rating = request.query_params.get('min_rating')
        min_downloads = request.query_params.get('min_downloads')
        
        if sort_by not in self.VALID_SORT_FIELDS:
            return Response(
                {"error": f"Invalid sort_by. Must be one of: {', '.join(self.VALID_SORT_FIELDS.keys())}"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        cache_key = f"model_leaderboard:{sort_by}:{category}:{min_rating}:{min_downloads}:{page}:{limit}"
        cached_data = self.get_cached_data(cache_key)
        if cached_data:
            return Response(cached_data)
        
        try:
            # Base queryset
            queryset = ModelEngagement.objects.all()
            
            # Apply category filter
            if category:
                queryset = queryset.filter(model__category=category)
            
            # Apply minimum rating filter
            if min_rating:
                queryset = queryset.filter(average_rating__gte=float(min_rating))
            
            # Apply minimum downloads filter
            if min_downloads:
                queryset = queryset.filter(download_count__gte=int(min_downloads))
            
            # Add computed fields
            if sort_by == 'rating':
                queryset = queryset.annotate(weighted_rating=self.calculate_weighted_rating())
            elif sort_by == 'trending':
                queryset = queryset.annotate(trending_score=self.calculate_trending_score())
            
            # Calculate total before pagination
            total_items = queryset.count()
            total_pages = (total_items + limit - 1) // limit
            
            # Apply sorting and pagination
            start = (page - 1) * limit
            end = start + limit
            
            models = queryset.order_by(self.VALID_SORT_FIELDS[sort_by])[start:end]
            
            # Serialize data
            serializer = ModelEngagementSerializer(models, many=True)
            data = {
                'results': serializer.data,
                'pagination': {
                    'current_page': page,
                    'total_pages': total_pages,
                    'page_size': limit,
                    'total_items': total_items
                },
                'filters': {
                    'sort_by': sort_by,
                    'category': category,
                    'min_rating': min_rating,
                    'min_downloads': min_downloads
                }
            }
            
            self.set_cached_data(cache_key, data)
            return Response(data)
            
        except Exception as e:
            logger.error(f"Error in ModelLeaderboardView: {str(e)}")
            return Response({"error": "Internal server error"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
