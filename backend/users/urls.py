from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    UserRegistrationView,
    UserLoginView,
    UserProfileView,
    UserAchievementsView,
    InviteCodeView,
    UserLeaderboardView,
    TokenVerifyView,
    ForgotPasswordView,
    ResetPasswordView,
    DashboardStatsView,
    RecentActivitiesView,
    EmailVerificationView,
    SocialAuthView,
    SocialAuthCallbackView,
    SocialAuthDisconnectView
)

urlpatterns = [
    # Authentication
    path('auth/register/', UserRegistrationView.as_view(), name='user_registration'),
    path('auth/login/', UserLoginView.as_view(), name='user_login'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/token/verify/', TokenVerifyView.as_view(), name='token_verify'),
    path('auth/forgot-password/', ForgotPasswordView.as_view(), name='forgot_password'),
    path('auth/reset-password/', ResetPasswordView.as_view(), name='reset_password'),
    path('auth/verify-email/', EmailVerificationView.as_view(), name='verify_email'),
    
    # Profile Management
    path('profile/', UserProfileView.as_view(), name='user_profile'),
    path('achievements/', UserAchievementsView.as_view(), name='user_achievements'),
    path('leaderboard/', UserLeaderboardView.as_view(), name='user_leaderboard'),
    
    # Dashboard
    path('dashboard/stats/', DashboardStatsView.as_view(), name='dashboard_stats'),
    path('dashboard/activities/', RecentActivitiesView.as_view(), name='recent_activities'),
    
    # Invite Codes
    path('invite-codes/', InviteCodeView.as_view(), name='invite_codes'),
    
    # Social Authentication URLs
    path('auth/<str:provider>/', SocialAuthView.as_view(), name='social-auth'),
    path('auth/<str:provider>/callback/', SocialAuthCallbackView.as_view(), name='social-auth-callback'),
    path('auth/<str:provider>/disconnect/', SocialAuthDisconnectView.as_view(), name='social-auth-disconnect'),
]
