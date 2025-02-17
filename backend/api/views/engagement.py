from rest_framework import viewsets, status, mixins
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Count, F
from django.utils import timezone
from django.core.cache import cache
from ...models.engagement import Comment, ModelUpvote, ModelEngagement
from ..serializers.engagement import CommentSerializer, CommentDetailSerializer, ModelEngagementSerializer
from ..permissions import IsOwnerOrReadOnly
from ..throttling import CommentRateThrottle, UpvoteRateThrottle

class EngagementViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated]
    throttle_classes = [UpvoteRateThrottle]

    @action(detail=True, methods=['POST'])
    def upvote(self, request, pk=None):
        """Toggle upvote for a model"""
        model = self.get_object()
        upvote, created = ModelUpvote.objects.get_or_create(
            user=request.user,
            model=model
        )
        
        if not created:
            upvote.delete()
            action = 'removed'
        else:
            action = 'added'
            
        # Update engagement metrics
        engagement = ModelEngagement.objects.get_or_create(model=model)[0]
        engagement.upvote_count = ModelUpvote.objects.filter(model=model).count()
        engagement.last_activity = timezone.now()
        engagement.save()
        
        # Invalidate cache
        cache_key = f'model_engagement_{model.id}'
        cache.delete(cache_key)
        
        return Response({
            'status': f'Upvote {action}',
            'upvote_count': engagement.upvote_count
        })

class CommentViewSet(viewsets.ModelViewSet):
    serializer_class = CommentSerializer
    permission_classes = [IsAuthenticated, IsOwnerOrReadOnly]
    throttle_classes = [CommentRateThrottle]

    def get_queryset(self):
        return Comment.objects.filter(
            model_id=self.kwargs['model_pk'],
            parent=None
        ).annotate(
            reply_count=Count('replies')
        ).order_by('-created_at')

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return CommentDetailSerializer
        return CommentSerializer

    def perform_create(self, serializer):
        model_id = self.kwargs['model_pk']
        parent_id = self.request.data.get('parent_id')
        
        comment = serializer.save(
            user=self.request.user,
            model_id=model_id,
            parent_id=parent_id
        )
        
        # Update engagement metrics
        engagement = ModelEngagement.objects.get_or_create(model_id=model_id)[0]
        engagement.comment_count = F('comment_count') + 1
        engagement.last_activity = timezone.now()
        engagement.save()
        
        # Invalidate cache
        cache_key = f'model_engagement_{model_id}'
        cache.delete(cache_key)

    def perform_destroy(self, instance):
        model_id = instance.model_id
        instance.delete()
        
        # Update engagement metrics
        engagement = ModelEngagement.objects.get(model_id=model_id)
        engagement.comment_count = F('comment_count') - 1
        engagement.save()
        
        # Invalidate cache
        cache_key = f'model_engagement_{model_id}'
        cache.delete(cache_key)
