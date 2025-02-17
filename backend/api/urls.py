from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    HealthCheckView,
    APIStatsView,
    RateLimitExceededView,
    APIDocumentationView,
    WebhookReceiverView,
    HeroStatsView,
)
from .views.leaderboard import ContributorLeaderboardView, ModelLeaderboardView, LeaderboardView
from .views import model_verification
from .views.profile import (
    ProfileView, ProfileStatsView, ProfilePictureUploadView,
    BadgesView, EngagementStatsView, EngagementHistoryView
)
from .views.models import (
    ModelListCreateView, ModelDetailView, MyModelsView,
    ModelVisibilityView, ModelVerificationStatusView,
    RequestModelVerificationView
)

urlpatterns = [
    # System Health and Monitoring
    path('health/', HealthCheckView.as_view(), name='health_check'),
    path('stats/', APIStatsView.as_view(), name='api_stats'),
    path('rate-limit/', RateLimitExceededView.as_view(), name='rate_limit'),
    
    # Documentation
    path('docs/', APIDocumentationView.as_view(), name='api_documentation'),
    
    # Webhook Integration
    path('webhook/', WebhookReceiverView.as_view(), name='webhook_receiver'),
    
    # Leaderboard
    path('leaderboard/', LeaderboardView.as_view(), name='leaderboard'),
    path('leaderboard/contributors/', ContributorLeaderboardView.as_view(), name='contributor-leaderboard'),
    path('leaderboard/models/', ModelLeaderboardView.as_view(), name='model-leaderboard'),
    
    # Hero Stats
    path('hero-stats/', HeroStatsView.as_view(), name='hero_stats'),
    
    # Profile URLs
    path('profile/', ProfileView.as_view(), name='profile'),
    path('profile/stats/', ProfileStatsView.as_view(), name='profile-stats'),
    path('profile/upload-picture/', ProfilePictureUploadView.as_view(), name='profile-picture-upload'),
    path('profile/badges/', BadgesView.as_view(), name='profile-badges'),
    path('profile/engagement/stats/', EngagementStatsView.as_view(), name='engagement-stats'),
    path('profile/engagement/history/', EngagementHistoryView.as_view(), name='engagement-history'),
    
    # Model URLs
    path('models/', ModelListCreateView.as_view(), name='model-list-create'),
    path('models/<int:pk>/', ModelDetailView.as_view(), name='model-detail'),
    path('models/my-models/', MyModelsView.as_view(), name='my-models'),
    path('models/<int:pk>/toggle-visibility/', ModelVisibilityView.as_view(), name='toggle-visibility'),
    path('models/<int:pk>/verification-status/', ModelVerificationStatusView.as_view(), name='verification-status'),
    path('models/<int:pk>/request-verification/', RequestModelVerificationView.as_view(), name='request-verification'),
    
    # Model Verification
    path('model-verification/', model_verification.SubmitVerificationRequestView.as_view(), name='submit_verification'),
    path('verified-models/', model_verification.VerifiedModelsListView.as_view(), name='verified_models'),
    path('model-verification/pending/', model_verification.PendingVerificationsView.as_view(), name='pending_verifications'),
    path('model-verification/<int:request_id>/approve/', model_verification.ApproveVerificationView.as_view(), name='approve_verification'),
    path('model-verification/<int:request_id>/reject/', model_verification.RejectVerificationView.as_view(), name='reject_verification'),
]
