from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'playground', views.PlaygroundViewSet, basename='playground')
router.register(r'test-history', views.TestHistoryViewSet, basename='test-history')

urlpatterns = [
    path('', include(router.urls)),
]
