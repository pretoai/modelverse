from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from django.db.models import Sum, Count, Max
from django.db.models.functions import Coalesce

from ..models.achievement import (
    Achievement,
    UserAchievement,
    AchievementRule,
    AchievementTier
)
from ..serializers.achievement import (
    AchievementSerializer,
    UserAchievementSerializer,
    AchievementProgressSerializer,
    AchievementUpdateSerializer,
    UserAchievementProgressUpdateSerializer
)

class AchievementViewSet(viewsets.ModelViewSet):
    queryset = Achievement.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action in ['update', 'partial_update']:
            return AchievementUpdateSerializer
        return AchievementSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        category = self.request.query_params.get('category', None)
        if category:
            queryset = queryset.filter(category=category)
        return queryset.prefetch_related('tiers', 'rules')

    @action(detail=False, methods=['get'])
    def categories(self, request):
        """Get all achievement categories with counts"""
        categories = Achievement.objects.values('category').annotate(
            total=Count('id'),
            points=Sum('points')
        )
        return Response(categories)

    @action(detail=True, methods=['post'])
    def award(self, request, pk=None):
        """Manually award an achievement to a user (admin only)"""
        if not request.user.is_staff:
            return Response(
                {"error": "Only staff members can manually award achievements"},
                status=status.HTTP_403_FORBIDDEN
            )

        achievement = self.get_object()
        user_id = request.data.get('user_id')
        if not user_id:
            return Response(
                {"error": "user_id is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        user_achievement, created = UserAchievement.objects.get_or_create(
            user_id=user_id,
            achievement=achievement,
            defaults={
                'progress': achievement.required_count,
                'completed': True,
                'completed_at': timezone.now()
            }
        )

        if not created and not user_achievement.completed:
            user_achievement.progress = achievement.required_count
            user_achievement.completed = True
            user_achievement.completed_at = timezone.now()
            user_achievement.save()

        return Response(UserAchievementSerializer(user_achievement).data)


class UserAchievementViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = UserAchievementSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return UserAchievement.objects.filter(
            user=self.request.user
        ).select_related(
            'achievement'
        ).prefetch_related(
            'achievement__tiers',
            'achievement__rules'
        )

    @action(detail=False, methods=['get'])
    def progress(self, request):
        """Get user's achievement progress summary"""
        user = request.user
        
        # Calculate category progress
        category_progress = {}
        for category in dict(Achievement.CATEGORY_CHOICES).keys():
            category_achievements = Achievement.objects.filter(category=category)
            total = category_achievements.count()
            completed = UserAchievement.objects.filter(
                user=user,
                achievement__category=category,
                completed=True
            ).count()
            points = UserAchievement.objects.filter(
                user=user,
                achievement__category=category,
                completed=True
            ).aggregate(
                points=Coalesce(Sum('achievement__points'), 0)
            )['points']
            
            category_progress[category] = {
                'total': total,
                'completed': completed,
                'points': points
            }

        # Calculate overall progress
        total_points = sum(cat['points'] for cat in category_progress.values())
        completed_achievements = UserAchievement.objects.filter(
            user=user,
            completed=True
        ).count()

        # Get streak information
        current_streak = self.calculate_current_streak(user)
        longest_streak = self.calculate_longest_streak(user)

        progress_data = {
            'category_progress': category_progress,
            'total_points': total_points,
            'completed_achievements': completed_achievements,
            'current_streak': current_streak,
            'longest_streak': longest_streak
        }

        serializer = AchievementProgressSerializer(progress_data)
        return Response(serializer.data)

    @action(detail=True, methods=['patch'])
    def update_progress(self, request, pk=None):
        """Update progress for a specific achievement"""
        user_achievement = self.get_object()
        serializer = UserAchievementProgressUpdateSerializer(data=request.data)
        
        if serializer.is_valid():
            progress = serializer.validated_data['progress']
            completed = serializer.validated_data.get('completed', None)

            user_achievement.progress = progress
            if completed is not None:
                user_achievement.completed = completed
                if completed and not user_achievement.completed_at:
                    user_achievement.completed_at = timezone.now()

            user_achievement.save()
            return Response(UserAchievementSerializer(user_achievement).data)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def calculate_current_streak(self, user):
        """Calculate user's current achievement streak"""
        # Implementation depends on your streak rules
        return 0

    def calculate_longest_streak(self, user):
        """Calculate user's longest achievement streak"""
        # Implementation depends on your streak rules
        return 0


class AchievementRuleViewSet(viewsets.ModelViewSet):
    queryset = AchievementRule.objects.all()
    serializer_class = AchievementRuleSerializer
    permission_classes = [permissions.IsAdminUser]


class AchievementTierViewSet(viewsets.ModelViewSet):
    queryset = AchievementTier.objects.all()
    serializer_class = AchievementTierSerializer
    permission_classes = [permissions.IsAdminUser]
