from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Count, Q, F
from django.utils import timezone
from django.shortcuts import get_object_or_404

from ..models.connection import (
    Connection,
    ConnectionMetrics,
    ConnectionRequest,
    BlockedUser
)
from ..serializers.connection import (
    ConnectionSerializer,
    ConnectionRequestSerializer,
    BlockedUserSerializer,
    ConnectionSuggestionSerializer,
    ConnectionStatsSerializer
)

class ConnectionViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ConnectionSerializer

    def get_queryset(self):
        return Connection.objects.filter(
            Q(follower=self.request.user) | Q(following=self.request.user)
        ).select_related(
            'follower',
            'following',
            'metrics'
        )

    def perform_create(self, serializer):
        serializer.save(follower=self.request.user)

    @action(detail=False, methods=['get'])
    def following(self, request):
        """Get users that the current user is following"""
        connections = self.get_queryset().filter(
            follower=request.user,
            status='accepted'
        )
        serializer = self.get_serializer(connections, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def followers(self, request):
        """Get users that are following the current user"""
        connections = self.get_queryset().filter(
            following=request.user,
            status='accepted'
        )
        serializer = self.get_serializer(connections, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def suggestions(self, request):
        """Get connection suggestions based on common interests and connections"""
        user = request.user
        following_ids = user.following_connections.values_list('following_id', flat=True)
        
        # Exclude users that are already being followed or blocked
        excluded_users = list(following_ids) + [user.id]
        blocked_users = user.blocked_users.values_list('blocked_user_id', flat=True)
        excluded_users.extend(blocked_users)

        # Get users with common connections
        common_connections = Connection.objects.filter(
            follower__in=following_ids,
            status='accepted'
        ).exclude(
            following__in=excluded_users
        ).values(
            'following'
        ).annotate(
            common_connections=Count('following')
        ).order_by('-common_connections')[:20]

        # Calculate suggestion scores
        suggestions = []
        for conn in common_connections:
            user_data = {
                'user': conn['following'],
                'common_connections': conn['common_connections'],
                'common_models': 0,  # Calculate based on your model sharing logic
                'common_verifications': 0,  # Calculate based on your verification logic
                'score': conn['common_connections'] * 10  # Basic scoring
            }
            suggestions.append(user_data)

        serializer = ConnectionSuggestionSerializer(suggestions, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def stats(self, request):
        """Get connection statistics for the current user"""
        user = request.user
        stats = {
            'following_count': user.following_connections.filter(status='accepted').count(),
            'followers_count': user.follower_connections.filter(status='accepted').count(),
            'blocked_count': user.blocked_users.count(),
            'pending_requests_count': user.received_requests.filter(status='pending').count()
        }
        serializer = ConnectionStatsSerializer(stats)
        return Response(serializer.data)


class ConnectionRequestViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ConnectionRequestSerializer

    def get_queryset(self):
        return ConnectionRequest.objects.filter(
            Q(sender=self.request.user) | Q(receiver=self.request.user)
        ).select_related('sender', 'receiver')

    def perform_create(self, serializer):
        serializer.save(sender=self.request.user)

    @action(detail=True, methods=['post'])
    def accept(self, request, pk=None):
        """Accept a connection request"""
        conn_request = self.get_object()
        if conn_request.receiver != request.user:
            return Response(
                {"error": "You can only accept requests sent to you"},
                status=status.HTTP_403_FORBIDDEN
            )

        conn_request.status = 'accepted'
        conn_request.save()

        # Create the connection
        Connection.objects.create(
            follower=conn_request.sender,
            following=conn_request.receiver,
            status='accepted'
        )

        return Response({"message": "Connection request accepted"})

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        """Reject a connection request"""
        conn_request = self.get_object()
        if conn_request.receiver != request.user:
            return Response(
                {"error": "You can only reject requests sent to you"},
                status=status.HTTP_403_FORBIDDEN
            )

        conn_request.status = 'rejected'
        conn_request.save()
        return Response({"message": "Connection request rejected"})


class BlockedUserViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = BlockedUserSerializer

    def get_queryset(self):
        return BlockedUser.objects.filter(
            user=self.request.user
        ).select_related('blocked_user')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

        # Remove any existing connections
        Connection.objects.filter(
            Q(follower=self.request.user, following=serializer.instance.blocked_user) |
            Q(following=self.request.user, follower=serializer.instance.blocked_user)
        ).delete()

        # Remove any pending requests
        ConnectionRequest.objects.filter(
            Q(sender=self.request.user, receiver=serializer.instance.blocked_user) |
            Q(receiver=self.request.user, sender=serializer.instance.blocked_user)
        ).delete()

    @action(detail=True, methods=['post'])
    def unblock(self, request, pk=None):
        """Unblock a user"""
        blocked = self.get_object()
        blocked.delete()
        return Response({"message": "User unblocked successfully"})
