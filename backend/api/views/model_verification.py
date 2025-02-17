from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.conf import settings
from ..models import ModelVerificationRequest
from ..serializers import VerificationRequestSerializer
from ..permissions import IsAdminUser
from ..services.email_service import EmailService
from django.core.paginator import Paginator
import logging

logger = logging.getLogger(__name__)

class SubmitVerificationRequestView(APIView):
    permission_classes = [IsAuthenticated]
    email_service = EmailService()

    def post(self, request):
        serializer = VerificationRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        # Check for existing pending requests
        existing_request = ModelVerificationRequest.objects.filter(
            model_link=serializer.validated_data['model_link'],
            status='pending'
        ).first()

        if existing_request:
            return Response(
                {'detail': 'A verification request for this model is already pending'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Save the request
        verification_request = serializer.save(requester=request.user)

        # Send email notification to admin
        try:
            self.email_service.send_verification_request_notification(
                to_email=settings.ADMIN_EMAIL,
                request_data={
                    'company_name': verification_request.company_name,
                    'website': verification_request.website,
                    'model_link': verification_request.model_link,
                    'justification': verification_request.justification
                }
            )
        except Exception as e:
            logger.error(f"Failed to send admin notification: {str(e)}")

        return Response(serializer.data, status=status.HTTP_201_CREATED)

class VerifiedModelsListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        page = int(request.query_params.get('page', 1))
        limit = int(request.query_params.get('limit', 10))
        sort_by = request.query_params.get('sort_by', 'latest')

        # Get verified models
        verified_models = ModelVerificationRequest.objects.filter(
            status='approved'
        ).select_related('model', 'user')  # Add select_related to optimize queries

        # Apply sorting
        if sort_by == 'oldest':
            verified_models = verified_models.order_by('verification_date')
        elif sort_by == 'company':
            verified_models = verified_models.order_by('company_name')
        else:  # latest first (default)
            verified_models = verified_models.order_by('-verification_date')

        # Apply pagination
        paginator = Paginator(verified_models, limit)
        try:
            current_page = paginator.page(page)
        except:
            current_page = paginator.page(1)

        serializer = VerificationRequestSerializer(current_page.object_list, many=True)
        
        return Response({
            'results': serializer.data,
            'total': paginator.count,
            'pages': paginator.num_pages,
            'current_page': page
        })

class PendingVerificationsView(APIView):
    permission_classes = [IsAuthenticated, IsAdminUser]

    def get(self, request):
        pending_requests = ModelVerificationRequest.objects.filter(
            status='pending'
        ).order_by('created_at')
        
        serializer = VerificationRequestSerializer(pending_requests, many=True)
        return Response(serializer.data)

class ApproveVerificationView(APIView):
    permission_classes = [IsAuthenticated, IsAdminUser]
    email_service = EmailService()

    def post(self, request, request_id):
        try:
            verification_request = ModelVerificationRequest.objects.get(id=request_id)
        except ModelVerificationRequest.DoesNotExist:
            return Response(
                {'detail': 'Verification request not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        if not verification_request.is_pending:
            return Response(
                {'detail': 'This request has already been processed'},
                status=status.HTTP_400_BAD_REQUEST
            )

        verification_request.status = 'approved'
        verification_request.save()
        
        # Send approval notification
        try:
            self.email_service.send_verification_status_update(
                to_email=verification_request.requester.email,
                company_name=verification_request.company_name,
                status='approved'
            )
        except Exception as e:
            logger.error(f"Failed to send approval notification: {str(e)}")
        
        return Response({'message': 'Verification request approved successfully'})

class RejectVerificationView(APIView):
    permission_classes = [IsAuthenticated, IsAdminUser]
    email_service = EmailService()

    def post(self, request, request_id):
        reason = request.data.get('reason')
        if not reason:
            return Response(
                {'detail': 'Rejection reason is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            verification_request = ModelVerificationRequest.objects.get(id=request_id)
        except ModelVerificationRequest.DoesNotExist:
            return Response(
                {'detail': 'Verification request not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        if not verification_request.is_pending:
            return Response(
                {'detail': 'This request has already been processed'},
                status=status.HTTP_400_BAD_REQUEST
            )

        verification_request.status = 'rejected'
        verification_request.rejection_reason = reason
        verification_request.save()
        
        # Send rejection notification
        try:
            self.email_service.send_verification_status_update(
                to_email=verification_request.requester.email,
                company_name=verification_request.company_name,
                status='rejected',
                rejection_reason=reason
            )
        except Exception as e:
            logger.error(f"Failed to send rejection notification: {str(e)}")
        
        return Response({'message': 'Verification request rejected successfully'})

class ModelVerificationRequestView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(requester=self.request.user)

class ModelVerificationListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    queryset = ModelVerificationRequest.objects.all()

    def get_queryset(self):
        return ModelVerificationRequest.objects.filter(requester=self.request.user)

class ModelVerificationDetailView(generics.RetrieveUpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    queryset = ModelVerificationRequest.objects.all()

    def get_object(self):
        obj = get_object_or_404(self.get_queryset(), pk=self.kwargs['pk'])
        self.check_object_permissions(self.request, obj)
        return obj

class ModelVerificationApproveView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        verification_request = get_object_or_404(ModelVerificationRequest, pk=pk)
        
        # Check if user has permission to approve
        if not request.user.has_perm('api.can_approve_verification'):
            return Response(
                {'error': 'You do not have permission to approve verification requests'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        verification_request.status = 'approved'
        verification_request.reviewer = request.user
        verification_request.reviewed_at = timezone.now()
        verification_request.save()
        
        return Response({'message': 'Verification request approved successfully'})

class ModelVerificationRejectView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        verification_request = get_object_or_404(ModelVerificationRequest, pk=pk)
        
        # Check if user has permission to reject
        if not request.user.has_perm('api.can_reject_verification'):
            return Response(
                {'error': 'You do not have permission to reject verification requests'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        verification_request.status = 'rejected'
        verification_request.reviewer = request.user
        verification_request.reviewed_at = timezone.now()
        verification_request.rejection_reason = request.data.get('reason', '')
        verification_request.save()
        
        return Response({'message': 'Verification request rejected successfully'})
