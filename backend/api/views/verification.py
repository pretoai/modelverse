from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.db.models import Q

from ..models.verification import ModelVerificationRequest
from ..serializers.verification import ModelVerificationRequestSerializer
from aimodels.models import AIModel

class IsAdminOrReviewer(permissions.BasePermission):
    """Custom permission to only allow admins or reviewers to access"""
    
    def has_permission(self, request, view):
        return request.user.is_authenticated and (
            request.user.is_staff or 
            request.user.groups.filter(name='model_reviewers').exists()
        )

class ModelVerificationRequestView(APIView):
    """
    Handle model verification requests with automated checks
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        """Submit a new verification request and run automated checks"""
        model_id = request.data.get('model_id')
        if not model_id:
            return Response({'error': 'model_id is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        model = get_object_or_404(AIModel, id=model_id)
        
        # Check if there's already a pending request
        if ModelVerificationRequest.objects.filter(
            model=model,
            status__in=['pending', 'auto_checking', 'manual_review']
        ).exists():
            return Response(
                {'error': 'An active verification request already exists for this model'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create verification request
        verification_data = {
            'model': model,
            'requester': request.user,
            'model_description': request.data.get('model_description', ''),
            'use_cases': request.data.get('use_cases', ''),
            'performance_metrics': request.data.get('performance_metrics', {}),
            'test_results': request.data.get('test_results', {})
        }
        
        verification_request = ModelVerificationRequest.objects.create(**verification_data)
        
        # Run automated checks asynchronously
        from django.core.cache import cache
        cache.set(f'verification_check_{verification_request.id}', 'started', 300)
        
        from django.db import transaction
        transaction.on_commit(lambda: verification_request.run_automated_checks())
        
        serializer = ModelVerificationRequestSerializer(verification_request)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    
    def get(self, request):
        """Get verification requests for the current user"""
        requests = ModelVerificationRequest.objects.filter(requester=request.user)
        serializer = ModelVerificationRequestSerializer(requests, many=True)
        return Response(serializer.data)

class PendingVerificationRequestsView(APIView):
    """
    View for managing verification requests (admin/reviewer only)
    """
    permission_classes = [IsAdminOrReviewer]
    
    def get(self, request):
        """Get verification requests by status"""
        status_filter = request.query_params.get('status', 'manual_review')
        if status_filter not in dict(ModelVerificationRequest.STATUS_CHOICES):
            return Response(
                {'error': f'Invalid status. Must be one of: {", ".join(dict(ModelVerificationRequest.STATUS_CHOICES).keys())}'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        requests = ModelVerificationRequest.objects.filter(status=status_filter)
        serializer = ModelVerificationRequestSerializer(requests, many=True)
        return Response(serializer.data)

class VerificationActionView(APIView):
    """
    Handle verification approval/rejection (admin/reviewer only)
    """
    permission_classes = [IsAdminOrReviewer]
    
    def post(self, request, request_id):
        verification_request = get_object_or_404(ModelVerificationRequest, id=request_id)
        
        # Check if request is in a valid state for actions
        if verification_request.status not in ['manual_review', 'auto_failed']:
            return Response(
                {'error': 'Can only take action on requests in manual review or auto-failed status'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        action = request.data.get('action')
        if action not in ['approve', 'reject', 'rerun_checks']:
            return Response(
                {'error': 'Invalid action. Must be "approve", "reject", or "rerun_checks"'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            if action == 'approve':
                notes = request.data.get('notes', '')
                verification_request.approve(reviewer=request.user, notes=notes)
            elif action == 'reject':
                reason = request.data.get('reason')
                if not reason:
                    return Response(
                        {'error': 'Rejection reason is required'},
                        status=status.HTTP_400_BAD_REQUEST
                    )
                verification_request.reject(reviewer=request.user, reason=reason)
            else:  # rerun_checks
                verification_request.run_automated_checks()
            
            serializer = ModelVerificationRequestSerializer(verification_request)
            return Response(serializer.data)
            
        except ValueError as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response(
                {'error': 'Failed to process verification request'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class VerificationCheckStatusView(APIView):
    """
    Check the status of automated verification checks
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request, request_id):
        verification_request = get_object_or_404(
            ModelVerificationRequest,
            id=request_id,
            requester=request.user
        )
        
        if verification_request.status == 'auto_checking':
            # Check if the async task is still running
            from django.core.cache import cache
            if cache.get(f'verification_check_{request_id}'):
                return Response({'status': 'running'})
            else:
                # If cache key expired but status still auto_checking, something went wrong
                verification_request.status = 'auto_failed'
                verification_request.rejection_reason = 'Automated checks timed out'
                verification_request.save()
        
        serializer = ModelVerificationRequestSerializer(verification_request)
        return Response(serializer.data)
