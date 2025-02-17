from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q
from django.utils import timezone
from django.shortcuts import get_object_or_404
from ..models.verification import ModelVerificationRequest
from ..serializers.model_verification import VerifiedModelResponseSerializer
from aimodels.models import AIModel
from aimodels.serializers import AIModelSerializer

class ModelListCreateView(APIView):
    """
    List all models or create a new model.
    GET: List all public models and user's private models
    POST: Create a new model
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """List all public models and user's private models"""
        models = AIModel.objects.filter(
            Q(is_public=True) | Q(creator=request.user)
        ).order_by('-created_at')
        serializer = AIModelSerializer(models, many=True)
        return Response(serializer.data)

    def post(self, request):
        """Create a new model"""
        serializer = AIModelSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(creator=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class ModelDetailView(APIView):
    """
    Retrieve, update or delete a model instance.
    """
    permission_classes = [IsAuthenticated]

    def get_object(self, pk, user):
        return get_object_or_404(AIModel, pk=pk, creator=user)

    def get(self, request, pk):
        model = self.get_object(pk, request.user)
        serializer = AIModelSerializer(model)
        return Response(serializer.data)

    def put(self, request, pk):
        model = self.get_object(pk, request.user)
        serializer = AIModelSerializer(model, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        model = self.get_object(pk, request.user)
        model.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

class MyModelsView(APIView):
    """
    List all models created by the current user.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        models = AIModel.objects.filter(creator=request.user).order_by('-created_at')
        serializer = AIModelSerializer(models, many=True)
        return Response(serializer.data)

class ModelVisibilityView(APIView):
    """
    Toggle the public/private status of a model.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        model = get_object_or_404(AIModel, pk=pk, creator=request.user)
        model.is_public = not model.is_public
        model.save()
        return Response({
            'status': 'success',
            'is_public': model.is_public
        })

class ModelVerificationStatusView(APIView):
    """
    Get the verification status of a model.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        model = get_object_or_404(AIModel, pk=pk, creator=request.user)
        verification = ModelVerificationRequest.objects.filter(
            model=model
        ).order_by('-submission_date').first()

        if not verification:
            return Response({
                'status': 'not_submitted',
                'message': 'No verification request found for this model'
            })

        return Response({
            'status': verification.status,
            'submission_date': verification.submission_date,
            'verification_date': verification.verification_date,
            'verifier': verification.verifier.username if verification.verifier else None,
            'rejection_reason': verification.rejection_reason
        })

class RequestModelVerificationView(APIView):
    """
    Submit a verification request for a model.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        model = get_object_or_404(AIModel, pk=pk, creator=request.user)
        
        # Check if there's already a pending request
        existing_request = ModelVerificationRequest.objects.filter(
            model=model,
            status='pending'
        ).first()
        
        if existing_request:
            return Response({
                'status': 'error',
                'message': 'A verification request is already pending for this model'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Create new verification request
        verification = ModelVerificationRequest.objects.create(
            model=model,
            user=request.user,
            status='pending',
            submission_date=timezone.now()
        )

        return Response({
            'status': 'success',
            'message': 'Verification request submitted successfully',
            'request_id': verification.id
        })
