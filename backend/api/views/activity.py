from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
from django.db.models import Q
from ..models.activity import Activity
from ..serializers.activity import ActivitySerializer, ActivityCreateSerializer
from ..pagination import StandardResultsSetPagination

class ActivityViewSet(viewsets.ModelViewSet):
    pagination_class = StandardResultsSetPagination
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        # Base queryset for activities
        queryset = Activity.objects.select_related('user', 'content_type')

        # Filter based on the request
        activity_type = self.request.query_params.get('type')
        if activity_type:
            queryset = queryset.filter(activity_type=activity_type)

        # Handle different visibility levels
        visibility_filter = Q(visibility='public') | Q(user=user)
        if user.is_authenticated:
            # Add activities visible to followers if the user follows the creator
            following_ids = user.following.values_list('id', flat=True)
            visibility_filter |= Q(visibility='followers', user_id__in=following_ids)

        queryset = queryset.filter(visibility_filter)
        return queryset

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return ActivityCreateSerializer
        return ActivitySerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['get'])
    def feed(self, request):
        """
        Get personalized activity feed for the current user
        """
        user = request.user
        following_ids = user.following.values_list('id', flat=True)
        
        # Get activities from followed users and user's own activities
        queryset = self.get_queryset().filter(
            Q(user_id__in=following_ids) |
            Q(user=user)
        ).order_by('-created_at')

        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def user_activities(self, request):
        """
        Get activities for a specific user
        """
        user_id = request.query_params.get('user_id')
        if not user_id:
            return Response(
                {"error": "user_id is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        queryset = self.get_queryset().filter(user_id=user_id)
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def hide(self, request, pk=None):
        """
        Hide an activity from the user's feed
        """
        activity = self.get_object()
        user = request.user

        # Add to user's hidden activities
        user.hidden_activities.add(activity)
        return Response({"message": "Activity hidden successfully"})

    @action(detail=True, methods=['post'])
    def report(self, request, pk=None):
        """
        Report an activity for moderation
        """
        activity = self.get_object()
        reason = request.data.get('reason', '')
        
        # Create activity report
        ActivityReport.objects.create(
            activity=activity,
            reported_by=request.user,
            reason=reason
        )
        return Response({"message": "Activity reported successfully"})
