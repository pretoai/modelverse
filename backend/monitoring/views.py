from django.shortcuts import render
from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Count, Avg
from django.utils import timezone
from datetime import timedelta
from .models import SystemLog, AuditTrail, PerformanceMetric
from .serializers import SystemLogSerializer, AuditTrailSerializer, PerformanceMetricSerializer

# Create your views here.

class SystemLogViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for viewing system logs
    """
    serializer_class = SystemLogSerializer
    permission_classes = [permissions.IsAdminUser]
    filterset_fields = ['level', 'source', 'user']
    search_fields = ['message', 'details']
    ordering_fields = ['timestamp', 'level', 'source']
    ordering = ['-timestamp']

    def get_queryset(self):
        queryset = SystemLog.objects.all()
        days = self.request.query_params.get('days', None)
        if days is not None:
            try:
                days = int(days)
                start_date = timezone.now() - timedelta(days=days)
                queryset = queryset.filter(timestamp__gte=start_date)
            except ValueError:
                pass
        return queryset

    @action(detail=False, methods=['get'])
    def summary(self, request):
        """Get summary of logs by level and source"""
        by_level = SystemLog.objects.values('level').annotate(count=Count('id'))
        by_source = SystemLog.objects.values('source').annotate(count=Count('id'))
        
        return Response({
            'by_level': by_level,
            'by_source': by_source
        })

class AuditTrailViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for viewing audit trails
    """
    serializer_class = AuditTrailSerializer
    permission_classes = [permissions.IsAdminUser]
    filterset_fields = ['action_type', 'resource_type', 'user']
    search_fields = ['description', 'changes']
    ordering_fields = ['timestamp', 'action_type', 'resource_type']
    ordering = ['-timestamp']

    def get_queryset(self):
        queryset = AuditTrail.objects.all()
        days = self.request.query_params.get('days', None)
        if days is not None:
            try:
                days = int(days)
                start_date = timezone.now() - timedelta(days=days)
                queryset = queryset.filter(timestamp__gte=start_date)
            except ValueError:
                pass
        return queryset

    @action(detail=False, methods=['get'])
    def summary(self, request):
        """Get summary of audit trails by action type and resource type"""
        by_action = AuditTrail.objects.values('action_type').annotate(count=Count('id'))
        by_resource = AuditTrail.objects.values('resource_type').annotate(count=Count('id'))
        
        return Response({
            'by_action': by_action,
            'by_resource': by_resource
        })

class PerformanceMetricViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for viewing performance metrics
    """
    serializer_class = PerformanceMetricSerializer
    permission_classes = [permissions.IsAdminUser]
    filterset_fields = ['metric_type', 'resource_type']
    ordering_fields = ['timestamp', 'metric_type', 'value']
    ordering = ['-timestamp']

    def get_queryset(self):
        queryset = PerformanceMetric.objects.all()
        hours = self.request.query_params.get('hours', None)
        if hours is not None:
            try:
                hours = int(hours)
                start_date = timezone.now() - timedelta(hours=hours)
                queryset = queryset.filter(timestamp__gte=start_date)
            except ValueError:
                pass
        return queryset

    @action(detail=False, methods=['get'])
    def summary(self, request):
        """Get summary of performance metrics by type"""
        metrics = PerformanceMetric.objects.values('metric_type').annotate(
            avg_value=Avg('value'),
            count=Count('id')
        )
        
        return Response({
            'metrics': metrics
        })
