from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.db.models import Q
from ..models.profile import ContributorProfile, Badge, UserBadge, Engagement
from ..serializers.profile import (
    ContributorProfileSerializer,
    ProfileUpdateSerializer,
    ProfileStatsSerializer,
    BadgeSerializer,
    EngagementSerializer
)
from PIL import Image
import io
import os
from django.core.files.uploadedfile import InMemoryUploadedFile
from rest_framework.exceptions import ValidationError
from django.db.models import Count
from django.db.models.functions import TruncDate, TruncWeek
from django.core.cache import cache
from datetime import timedelta
from community.models import Discussion, DiscussionComment, ModelRating

class ProfileView(APIView):
    """
    Get or update the user's profile
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile = get_object_or_404(ContributorProfile, user=request.user)
        serializer = ContributorProfileSerializer(profile)
        return Response(serializer.data)

    def patch(self, request):
        profile = get_object_or_404(ContributorProfile, user=request.user)
        serializer = ProfileUpdateSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(ContributorProfileSerializer(profile).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class ProfileStatsView(APIView):
    """
    Get user's profile statistics with detailed metrics and optimized calculations
    """
    permission_classes = [IsAuthenticated]
    
    def get_streak_info(self, profile):
        """Calculate current and longest streaks"""
        # Get daily engagement records
        daily_activity = Engagement.objects.filter(
            profile=profile
        ).annotate(
            date=TruncDate('created_at')
        ).values('date').annotate(
            count=Count('id')
        ).order_by('-date')
        
        # Calculate current streak
        current_streak = 0
        today = timezone.now().date()
        
        for activity in daily_activity:
            if activity['date'] == today - timedelta(days=current_streak):
                current_streak += 1
            else:
                break
        
        # Calculate longest streak
        longest_streak = 0
        current_count = 0
        prev_date = None
        
        for activity in daily_activity:
            if prev_date is None:
                current_count = 1
            elif (prev_date - activity['date']).days == 1:
                current_count += 1
            else:
                longest_streak = max(longest_streak, current_count)
                current_count = 1
            prev_date = activity['date']
        
        longest_streak = max(longest_streak, current_count)
        
        return {
            'current_streak': current_streak,
            'longest_streak': longest_streak,
            'last_active': daily_activity[0]['date'] if daily_activity else None
        }
    
    def get_contribution_stats(self, profile):
        """Get detailed contribution statistics"""
        from django.db.models import Sum, Avg
        
        # Get base stats with caching
        cache_key = f'contribution_stats_{profile.id}'
        stats = cache.get(cache_key)
        
        if not stats:
            stats = {
                'discussions': {
                    'total': Discussion.objects.filter(author=profile.user).count(),
                    'upvotes_received': Discussion.objects.filter(
                        author=profile.user
                    ).aggregate(total=Sum('upvotes'))['total'] or 0,
                    'average_upvotes': Discussion.objects.filter(
                        author=profile.user
                    ).aggregate(avg=Avg('upvotes'))['avg'] or 0
                },
                'comments': {
                    'total': DiscussionComment.objects.filter(creator=profile.user).count(),
                    'upvotes_received': DiscussionComment.objects.filter(
                        creator=profile.user
                    ).aggregate(total=Sum('upvotes'))['total'] or 0
                },
                'model_ratings': {
                    'total': ModelRating.objects.filter(user=profile.user).count(),
                    'average_rating': ModelRating.objects.filter(
                        user=profile.user
                    ).aggregate(avg=Avg('rating'))['avg'] or 0
                },
                'models': {
                    'total': profile.user.models.count(),
                    'verified': profile.user.models.filter(is_verified=True).count(),
                    'total_downloads': profile.user.models.aggregate(
                        total=Sum('download_count')
                    )['total'] or 0,
                    'average_rating': profile.user.models.aggregate(
                        avg=Avg('average_rating')
                    )['avg'] or 0
                }
            }
            
            # Cache for 1 hour
            cache.set(cache_key, stats, 3600)
        
        return stats
    
    def get_activity_trends(self, profile):
        """Get activity trends over time"""
        from django.db.models import Count
        
        # Get weekly activity for the last 12 weeks
        end_date = timezone.now()
        start_date = end_date - timedelta(weeks=12)
        
        weekly_activity = Engagement.objects.filter(
            profile=profile,
            created_at__gte=start_date
        ).annotate(
            week=TruncWeek('created_at')
        ).values('week').annotate(
            discussions=Sum('discussions_created'),
            comments=Sum('replies_posted'),
            ratings=Sum('model_ratings'),
            upvotes_given=Sum('upvotes_given'),
            upvotes_received=Sum('upvotes_received')
        ).order_by('week')
        
        return list(weekly_activity)
    
    def get(self, request):
        profile = get_object_or_404(ContributorProfile, user=request.user)
        
        # Get all stats in parallel using async tasks
        streak_info = self.get_streak_info(profile)
        contribution_stats = self.get_contribution_stats(profile)
        activity_trends = self.get_activity_trends(profile)
        
        response_data = {
            'streaks': streak_info,
            'contributions': contribution_stats,
            'activity_trends': activity_trends,
            'reputation': {
                'score': profile.reputation_score,
                'rank': profile.get_rank(),
                'next_rank': profile.get_next_rank(),
                'progress_to_next': profile.get_progress_to_next_rank()
            }
        }
        
        return Response(response_data)

class ProfilePictureUploadView(APIView):
    """
    Upload profile picture with validation and optimization
    """
    permission_classes = [IsAuthenticated]
    MAX_UPLOAD_SIZE = 5 * 1024 * 1024  # 5MB
    ALLOWED_TYPES = {'image/jpeg', 'image/png', 'image/gif'}
    MAX_IMAGE_SIZE = (800, 800)

    def validate_image(self, image):
        if image.size > self.MAX_UPLOAD_SIZE:
            raise ValidationError(f'Image size cannot exceed {self.MAX_UPLOAD_SIZE / (1024 * 1024)}MB')
        
        if image.content_type not in self.ALLOWED_TYPES:
            raise ValidationError('Only JPEG, PNG and GIF images are allowed')
        
        return True

    def optimize_image(self, image):
        img = Image.open(image)
        
        # Convert to RGB if necessary
        if img.mode not in ('L', 'RGB'):
            img = img.convert('RGB')
        
        # Resize if larger than maximum size
        if img.size[0] > self.MAX_IMAGE_SIZE[0] or img.size[1] > self.MAX_IMAGE_SIZE[1]:
            img.thumbnail(self.MAX_IMAGE_SIZE, Image.Resampling.LANCZOS)
        
        # Save optimized image
        output = io.BytesIO()
        img.save(output, format='JPEG', quality=85, optimize=True)
        output.seek(0)
        
        return InMemoryUploadedFile(
            output,
            'ImageField',
            f"{os.path.splitext(image.name)[0]}.jpg",
            'image/jpeg',
            output.getbuffer().nbytes,
            None
        )

    def post(self, request):
        try:
            if 'image' not in request.FILES:
                return Response({'error': 'No image file provided'}, status=status.HTTP_400_BAD_REQUEST)
            
            image = request.FILES['image']
            
            # Validate image
            self.validate_image(image)
            
            # Optimize image
            optimized_image = self.optimize_image(image)
            
            # Get user's profile
            profile = get_object_or_404(ContributorProfile, user=request.user)
            
            # Delete old profile picture if it exists
            if profile.profile_picture:
                profile.profile_picture.delete(save=False)
            
            # Save new profile picture
            profile.profile_picture = optimized_image
            profile.save()
            
            return Response({
                'message': 'Profile picture updated successfully',
                'profile_picture_url': request.build_absolute_uri(profile.profile_picture.url)
            })
            
        except ValidationError as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'error': 'Failed to upload profile picture'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class BadgesView(APIView):
    """
    Get user's badges
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user_badges = UserBadge.objects.filter(user=request.user).select_related('badge')
        badges = [user_badge.badge for user_badge in user_badges]
        serializer = BadgeSerializer(badges, many=True)
        return Response(serializer.data)

class EngagementHistoryView(APIView):
    """
    Get user's engagement history with filtering and pagination
    """
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        # Get user's profile
        profile = get_object_or_404(ContributorProfile, user=request.user)
        
        # Parse query parameters
        page = int(request.GET.get('page', 1))
        page_size = min(int(request.GET.get('page_size', 10)), 50)  # Max 50 items per page
        start_date = request.GET.get('start_date')
        end_date = request.GET.get('end_date')
        activity_type = request.GET.get('activity_type')
        
        # Base queryset
        queryset = Engagement.objects.filter(profile=profile)
        
        # Apply filters
        if start_date:
            try:
                start = timezone.datetime.strptime(start_date, '%Y-%m-%d').date()
                queryset = queryset.filter(date__gte=start)
            except ValueError:
                return Response({'error': 'Invalid start_date format. Use YYYY-MM-DD'}, 
                             status=status.HTTP_400_BAD_REQUEST)
        
        if end_date:
            try:
                end = timezone.datetime.strptime(end_date, '%Y-%m-%d').date()
                queryset = queryset.filter(date__lte=end)
            except ValueError:
                return Response({'error': 'Invalid end_date format. Use YYYY-MM-DD'}, 
                             status=status.HTTP_400_BAD_REQUEST)
        
        # Activity type filter
        if activity_type:
            valid_types = {'discussion', 'reply', 'upvote', 'model_rating'}
            if activity_type not in valid_types:
                return Response({'error': f'Invalid activity_type. Must be one of: {", ".join(valid_types)}'}, 
                             status=status.HTTP_400_BAD_REQUEST)
            
            if activity_type == 'discussion':
                queryset = queryset.filter(discussions_created__gt=0)
            elif activity_type == 'reply':
                queryset = queryset.filter(replies_posted__gt=0)
            elif activity_type == 'upvote':
                queryset = queryset.filter(Q(upvotes_given__gt=0) | Q(upvotes_received__gt=0))
            elif activity_type == 'model_rating':
                queryset = queryset.filter(model_ratings__gt=0)
        
        # Order by date descending
        queryset = queryset.order_by('-date')
        
        # Calculate pagination
        total_items = queryset.count()
        total_pages = (total_items + page_size - 1) // page_size
        
        if page < 1 or (total_items > 0 and page > total_pages):
            return Response({'error': f'Page must be between 1 and {total_pages}'}, 
                         status=status.HTTP_400_BAD_REQUEST)
        
        # Get paginated results
        start_idx = (page - 1) * page_size
        end_idx = start_idx + page_size
        page_items = queryset[start_idx:end_idx]
        
        # Serialize results
        serializer = EngagementSerializer(page_items, many=True)
        
        # Calculate engagement stats
        total_discussions = sum(item.discussions_created for item in page_items)
        total_replies = sum(item.replies_posted for item in page_items)
        total_upvotes_given = sum(item.upvotes_given for item in page_items)
        total_upvotes_received = sum(item.upvotes_received for item in page_items)
        
        return Response({
            'results': serializer.data,
            'pagination': {
                'current_page': page,
                'total_pages': total_pages,
                'page_size': page_size,
                'total_items': total_items
            },
            'stats': {
                'total_discussions': total_discussions,
                'total_replies': total_replies,
                'total_upvotes_given': total_upvotes_given,
                'total_upvotes_received': total_upvotes_received
            }
        })

class EngagementStatsView(APIView):
    """
    Get user's engagement statistics
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        now = timezone.now()
        
        # Get user's contribution stats
        contributor_stats = ContributorStats.objects.filter(user=user).first()
        if not contributor_stats:
            contributor_stats = ContributorStats.objects.create(user=user)
        
        # Calculate current streak
        streak_end = now.date()
        current_streak = 0
        
        while True:
            has_activity = ModelEngagement.objects.filter(
                user=user,
                created_at__date=streak_end
            ).exists()
            
            if not has_activity:
                break
                
            current_streak += 1
            streak_end -= timedelta(days=1)
        
        # Get engagement stats for last 30 days
        thirty_days_ago = now - timedelta(days=30)
        daily_stats = ModelEngagement.objects.filter(
            user=user,
            created_at__gte=thirty_days_ago
        ).values('created_at__date').annotate(
            interactions=Count('id'),
            points_earned=Sum('points_earned')
        ).order_by('created_at__date')
        
        # Format daily stats
        engagement_history = [
            {
                'date': stat['created_at__date'].isoformat(),
                'interactions': stat['interactions'],
                'points_earned': stat['points_earned'] or 0
            }
            for stat in daily_stats
        ]
        
        return Response({
            'total_contributions': contributor_stats.total_contributions,
            'experience_points': contributor_stats.experience_points,
            'current_level': contributor_stats.current_level,
            'current_streak': current_streak,
            'engagement_history': engagement_history,
            'reputation_score': contributor_stats.reputation_score,
        })
