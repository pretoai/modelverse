from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'logs', views.SystemLogViewSet, basename='systemlog')
router.register(r'audit-trails', views.AuditTrailViewSet, basename='audittrail')
router.register(r'metrics', views.PerformanceMetricViewSet, basename='performancemetric')

urlpatterns = [
    path('', include(router.urls)),
    path('metrics/', include('django_prometheus.urls')),  # Prometheus metrics endpoint
]
