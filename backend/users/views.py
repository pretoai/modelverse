from tokenize import TokenError
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken, AccessToken
from django.contrib.auth import authenticate
from django.core.exceptions import ValidationError
from django.contrib.auth.password_validation import validate_password
from django.utils.crypto import get_random_string
from django.core.mail import send_mail
from django.conf import settings
from django.utils import timezone
from datetime import timedelta
from aimodels.models import AIModel
from django.db.models import Avg

from .models import CustomUser, UserAchievement, InviteCode, UserActivity
from deployment.models import ModelInferenceRequest
from .serializers import (
    UserSerializer, 
    UserProfileSerializer, 
    UserAchievementSerializer,
    InviteCodeSerializer,
    UserActivitySerializer
)

# Create your views here.

class UserRegistrationView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = UserSerializer(data=request.data)
        if serializer.is_valid():
            # Set username to email if not provided
            if not request.data.get('username'):
                serializer.validated_data['username'] = serializer.validated_data['email']
                
            # Check invite code if required
            invite_code = request.data.get('invite_code')
            if invite_code:
                try:
                    code = InviteCode.objects.get(code=invite_code, is_active=True, used_by__isnull=True)
                except InviteCode.DoesNotExist:
                    return Response({'error': 'Invalid or used invite code'}, status=status.HTTP_400_BAD_REQUEST)
            
            # Create user
            user = serializer.save()
            
            # Generate email verification token
            user.email_verification_token = get_random_string(64)
            user.email_verification_token_expires_at = timezone.now() + timedelta(days=1)
            user.save()
            
            # Send verification email
            verification_url = f"{settings.FRONTEND_URL}/verify-email?token={user.email_verification_token}"
            send_mail(
                'Verify your email',
                f'Click the following link to verify your email: {verification_url}',
                settings.DEFAULT_FROM_EMAIL,
                [user.email],
                fail_silently=False,
            )
            
            # Mark invite code as used if provided
            if invite_code:
                code.used_by = user
                code.used_at = timezone.now()
                code.save()
            
            # Generate tokens
            refresh = RefreshToken.for_user(user)
            
            return Response({
                'refresh_token': str(refresh),
                'access_token': str(refresh.access_token),
                'user': serializer.data,
                'message': 'Please check your email to verify your account'
            }, status=status.HTTP_201_CREATED)
            
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class UserLoginView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        email = request.data.get('email')
        password = request.data.get('password')
        user = authenticate(username=email, password=password)
        print(user)
        if user:
            refresh = RefreshToken.for_user(user)
            return Response({
                'refresh': str(refresh),
                'access': str(refresh.access_token),
                'user': UserSerializer(user).data
            })
        return Response({'error': 'Invalid Credentials'}, status=status.HTTP_401_UNAUTHORIZED)

class UserProfileView(APIView):
    def get(self, request):
        try:
            user = CustomUser.objects.get(id=request.user.id)
            serializer = UserProfileSerializer(user)
            return Response(serializer.data)
        except ObjectDoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
    
    def put(self, request):
        try:
            user = CustomUser.objects.get(id=request.user.id)
            serializer = UserSerializer(user, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except ObjectDoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

class UserAchievementsView(APIView):
    def get(self, request):
        achievements = UserAchievement.objects.filter(user=request.user)
        serializer = UserAchievementSerializer(achievements, many=True)
        return Response(serializer.data)

class InviteCodeView(APIView):
    def post(self, request):
        invite_code = request.data.get('invite_code')
        try:
            invite = InviteCode.objects.get(code=invite_code, is_active=True)
            invite.used_by = request.user
            invite.is_active = False
            invite.save()
            
            # Award experience points or badges for using invite code
            request.user.experience_points += 50
            request.user.level_up()
            request.user.save()
            
            return Response({'message': 'Invite code successfully used'}, status=status.HTTP_200_OK)
        except ObjectDoesNotExist:
            return Response({'error': 'Invalid or used invite code'}, status=status.HTTP_400_BAD_REQUEST)

class TokenVerifyView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        token = request.data.get('token')
        if not token:
            return Response({'valid': False}, status=status.HTTP_400_BAD_REQUEST)
            
        try:
            # Verify the token by attempting to decode it
            AccessToken(token)
            return Response({'valid': True})
        except TokenError:
            return Response({'valid': False})

class UserLeaderboardView(APIView):
    def get(self, request):
        # Top users by experience points and contributions
        top_users = CustomUser.objects.order_by('-experience_points', '-total_contributions')[:50]
        serializer = UserSerializer(top_users, many=True)
        return Response(serializer.data)

class ForgotPasswordView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        email = request.data.get('email')
        try:
            user = CustomUser.objects.get(email=email)
            # Generate reset token
            reset_token = get_random_string(64)
            user.password_reset_token = reset_token
            user.password_reset_token_created = timezone.now()
            user.save()
            
            # Send email
            reset_link = f"{settings.FRONTEND_URL}/auth/reset-password?token={reset_token}"
            send_mail(
                'Password Reset Request',
                f'Click the following link to reset your password: {reset_link}',
                settings.DEFAULT_FROM_EMAIL,
                [email],
                fail_silently=False,
            )
            return Response({'message': 'Password reset email sent'})
        except CustomUser.DoesNotExist:
            return Response({'error': 'No user found with this email'}, status=status.HTTP_404_NOT_FOUND)

class ResetPasswordView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        token = request.data.get('token')
        new_password = request.data.get('new_password')
        
        if not token or not new_password:
            return Response({'error': 'Token and new password are required'}, 
                          status=status.HTTP_400_BAD_REQUEST)
        
        try:
            user = CustomUser.objects.get(password_reset_token=token)
            
            # Check if token is expired (24 hours)
            if not user.password_reset_token_created or \
               user.password_reset_token_created < timezone.now() - timedelta(hours=24):
                return Response({'error': 'Reset token has expired'}, 
                              status=status.HTTP_400_BAD_REQUEST)
            
            # Reset password
            user.set_password(new_password)
            user.password_reset_token = None
            user.password_reset_token_created = None
            user.save()
            
            return Response({'message': 'Password reset successful'})
        except CustomUser.DoesNotExist:
            return Response({'error': 'Invalid reset token'}, 
                          status=status.HTTP_400_BAD_REQUEST)

class DashboardStatsView(APIView):
    """View to get dashboard statistics for the current user"""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        try:
            # Get user's model statistics
            model_count = AIModel.objects.filter(creator=user).count()
            
            # Get activity statistics for last 30 days
            thirty_days_ago = timezone.now() - timezone.timedelta(days=30)
            recent_activities = UserActivity.objects.filter(
                user=user,
                created_at__gte=thirty_days_ago
            ).count()
            
            # Get achievement stats
            achievements = UserAchievement.objects.filter(user=user)
            total_achievements = achievements.count()
            
            stats = {
                'totalModels': model_count,
                'userModels': model_count,  # For now, these are the same
                'communityModels': AIModel.objects.filter(is_public=True).exclude(creator=user).count(),
                'topRatedModel': self.get_top_rated_model(),
                'achievements': {
                    'total': total_achievements,
                    'recentlyEarned': achievements.filter(date_earned__gte=thirty_days_ago).count(),
                    'experiencePoints': user.experience_points,
                    'level': user.current_level
                }
            }
            
            return Response(stats)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    def get_top_rated_model(self):
        """Get the highest rated model"""
        try:
            top_model = AIModel.objects.filter(
                is_public=True
            ).annotate(
                avg_rating=Avg('ratings__rating')
            ).order_by('-avg_rating').first()
            
            if top_model:
                return {
                    'id': str(top_model.id),
                    'name': top_model.name,
                    'description': top_model.description,
                    'category': top_model.model_type,
                    'type': 'model',
                    'version': top_model.version,
                    'visibility': 'public' if top_model.is_public else 'private',
                    'rating': float(top_model.avg_rating) if hasattr(top_model, 'avg_rating') else 0,
                    'total_ratings': top_model.ratings.count(),
                    'top_rated': 'true',
                    'created_at': top_model.created_at,
                    'updated_at': top_model.updated_at,
                    'creator': {
                        'id': str(top_model.creator.id),
                        'username': top_model.creator.username,
                        'avatar': top_model.creator.profile.avatar.url if hasattr(top_model.creator, 'profile') and top_model.creator.profile.avatar else None
                    }
                }
            return None
        except Exception as e:
            print(f"Error getting top rated model: {e}")
            return None

class RecentActivitiesView(APIView):
    """
    View to get recent activities for the current user
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        try:
            # Get query parameters
            days = int(request.query_params.get('days', 7))
            limit = int(request.query_params.get('limit', 10))
            
            # Calculate the date range
            start_date = timezone.now() - timezone.timedelta(days=days)
            
            # Get recent activities
            activities = UserActivity.objects.filter(
                user=request.user,
                created_at__gte=start_date
            ).order_by('-created_at')[:limit]
            
            # Format activities to match frontend expectations
            formatted_activities = []
            for activity in activities:
                formatted_activity = {
                    'id': str(activity.id),
                    'type': activity.activity_type,
                    'description': activity.description,
                    'timestamp': activity.created_at.isoformat(),
                    'metadata': activity.metadata
                }
                formatted_activities.append(formatted_activity)
            
            return Response(formatted_activities)
            
        except ValueError as e:
            return Response(
                {'error': 'Invalid query parameters'},
                status=status.HTTP_400_BAD_REQUEST
            )
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class EmailVerificationView(APIView):
    """Handle email verification"""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        token = request.data.get('token')
        if not token:
            return Response({'error': 'Verification token is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = CustomUser.objects.get(email_verification_token=token, is_email_verified=False)
            if user.email_verification_token_expires_at < timezone.now():
                return Response({'error': 'Verification token has expired'}, status=status.HTTP_400_BAD_REQUEST)
            
            user.is_email_verified = True
            user.email_verification_token = None
            user.email_verification_token_expires_at = None
            user.save()

            return Response({'message': 'Email verified successfully'})
        except CustomUser.DoesNotExist:
            return Response({'error': 'Invalid verification token'}, status=status.HTTP_400_BAD_REQUEST)

class TokenRefreshView(APIView):
    """Refresh access token"""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        refresh_token = request.data.get('refresh_token')
        if not refresh_token:
            return Response({'error': 'Refresh token is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            token = RefreshToken(refresh_token)
            access_token = str(token.access_token)
            
            return Response({
                'access_token': access_token,
                'token_type': 'Bearer',
                'expires_in': int(settings.SIMPLE_JWT['ACCESS_TOKEN_LIFETIME'].total_seconds())
            })
        except TokenError:
            return Response({'error': 'Invalid refresh token'}, status=status.HTTP_401_UNAUTHORIZED)

class SocialAuthView(APIView):
    """
    Initiate social authentication
    """
    permission_classes = []

    def get(self, request, provider):
        if provider not in ['google', 'github']:
            return Response(
                {'error': 'Invalid provider'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        from social_django.utils import load_strategy, load_backend
        strategy = load_strategy(request)
        backend = load_backend(strategy=strategy, name=provider, redirect_uri=None)
        
        auth_url = backend.auth_url()
        return Response({'auth_url': auth_url})

class SocialAuthCallbackView(APIView):
    """
    Handle social authentication callback
    """
    permission_classes = []

    def get(self, request, provider):
        if provider not in ['google', 'github']:
            return Response(
                {'error': 'Invalid provider'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        code = request.GET.get('code')
        if not code:
            return Response(
                {'error': 'No authorization code provided'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            from social_django.utils import load_strategy, load_backend
            strategy = load_strategy(request)
            backend = load_backend(strategy=strategy, name=provider, redirect_uri=None)
            
            # Complete the authentication process
            user = backend.complete(request=request)
            
            # Generate JWT tokens
            refresh = RefreshToken.for_user(user)
            access_token = str(refresh.access_token)
            
            return Response({
                'access_token': access_token,
                'refresh_token': str(refresh),
                'user': {
                    'id': user.id,
                    'email': user.email,
                    'username': user.username,
                    'first_name': user.first_name,
                    'last_name': user.last_name,
                    'avatar_url': user.avatar_url,
                    'is_email_verified': user.is_email_verified,
                }
            })
            
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )

class SocialAuthDisconnectView(APIView):
    """
    Disconnect social authentication provider
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, provider):
        if provider not in ['google', 'github']:
            return Response(
                {'error': 'Invalid provider'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        user = request.user
        
        if provider == 'google':
            if not user.google_id:
                return Response(
                    {'error': 'No Google account connected'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            user.google_id = None
            
        elif provider == 'github':
            if not user.github_id:
                return Response(
                    {'error': 'No GitHub account connected'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            user.github_id = None
        
        user.save()
        return Response({'message': f'{provider.title()} account disconnected successfully'})
