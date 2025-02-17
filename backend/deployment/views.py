from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import (
    DeploymentConfiguration, 
    DeploymentLog, 
    ModelInferenceRequest
)
from .serializers import (
    DeploymentConfigurationSerializer, 
    DeploymentLogSerializer, 
    ModelInferenceRequestSerializer
)
from core.models import SystemLog, AuditTrail
from aimodels.models import AIModel

import uuid

class DeploymentConfigurationViewSet(viewsets.ModelViewSet):
    """
    Advanced deployment configuration management
    """
    queryset = DeploymentConfiguration.objects.all()
    serializer_class = DeploymentConfigurationSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """
        Filter deployments based on user and optional parameters
        """
        queryset = super().get_queryset()
        model_id = self.request.query_params.get('model_id')
        status = self.request.query_params.get('status')
        
        if model_id:
            queryset = queryset.filter(model_id=model_id)
        if status:
            queryset = queryset.filter(status=status)
        
        return queryset.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        """
        Custom create method with additional logging
        """
        model_id = self.request.data.get('model_id')
        try:
            model = AIModel.objects.get(id=model_id)
            deployment = serializer.save(
                model=model, 
                user=self.request.user
            )
            
            # Log system and audit trail
            SystemLog.log(
                message=f"New deployment created for model {model.name}",
                source='DEPLOYMENT',
                details={'deployment_id': str(deployment.id)}
            )
            
            AuditTrail.record_action(
                user=self.request.user,
                action_type='CREATE',
                resource_type='DEPLOYMENT',
                resource_id=deployment.id,
                new_state=serializer.data
            )
            
            return deployment
        except AIModel.DoesNotExist:
            raise serializers.ValidationError("Invalid model ID")
    
    @action(detail=True, methods=['POST'])
    def regenerate_api_key(self, request, pk=None):
        """
        Regenerate API key for a deployment
        """
        deployment = self.get_object()
        new_key = deployment.generate_new_api_key()
        
        AuditTrail.record_action(
            user=request.user,
            action_type='UPDATE',
            resource_type='DEPLOYMENT',
            resource_id=deployment.id,
            details={'action': 'API Key Regenerated'}
        )
        
        return Response({'api_key': str(new_key)})
    
    @action(detail=True, methods=['POST'])
    def update_status(self, request, pk=None):
        """
        Update deployment status
        """
        deployment = self.get_object()
        new_status = request.data.get('status')
        
        if new_status:
            deployment.update_deployment_status(new_status)
            
            AuditTrail.record_action(
                user=request.user,
                action_type='UPDATE',
                resource_type='DEPLOYMENT',
                resource_id=deployment.id,
                details={'status': new_status}
            )
            
            return Response({'status': deployment.status})
        
        return Response(
            {'error': 'Status is required'}, 
            status=status.HTTP_400_BAD_REQUEST
        )

class DeploymentLogViewSet(viewsets.ModelViewSet):
    """
    Deployment logs management
    """
    queryset = DeploymentLog.objects.all()
    serializer_class = DeploymentLogSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """
        Filter logs by deployment and user
        """
        queryset = super().get_queryset()
        deployment_id = self.request.query_params.get('deployment_id')
        
        if deployment_id:
            queryset = queryset.filter(
                deployment_id=deployment_id, 
                deployment__user=self.request.user
            )
        
        return queryset

class ModelInferenceRequestViewSet(viewsets.ModelViewSet):
    """
    Model inference request management
    """
    queryset = ModelInferenceRequest.objects.all()
    serializer_class = ModelInferenceRequestSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """
        Filter inference requests by deployment and user
        """
        queryset = super().get_queryset()
        deployment_id = self.request.query_params.get('deployment_id')
        
        if deployment_id:
            queryset = queryset.filter(
                deployment_id=deployment_id, 
                deployment__user=self.request.user
            )
        
        return queryset
    
    def perform_create(self, serializer):
        """
        Create inference request with additional validation
        """
        deployment_id = self.request.data.get('deployment_id')
        try:
            deployment = DeploymentConfiguration.objects.get(
                id=deployment_id, 
                user=self.request.user
            )
            
            inference_request = serializer.save(
                deployment=deployment, 
                user=self.request.user
            )
            
            # Log system activity
            SystemLog.log(
                message=f"Inference request created for deployment {deployment.name}",
                source='DEPLOYMENT',
                details={'inference_request_id': str(inference_request.id)}
            )
            
            return inference_request
        except DeploymentConfiguration.DoesNotExist:
            raise serializers.ValidationError("Invalid deployment configuration")
    
    @action(detail=True, methods=['POST'])
    def process_inference(self, request, pk=None):
        """
        Process inference request
        """
        inference_request = self.get_object()
        
        # Simulate inference processing
        try:
            # In a real-world scenario, this would interact with the actual model
            output_data = self._simulate_inference(inference_request.input_data)
            
            inference_request.update_inference_result(
                output_data=output_data,
                status='COMPLETED'
            )
            
            return Response({
                'output': output_data,
                'status': inference_request.status
            })
        
        except Exception as e:
            inference_request.update_inference_result(
                output_data={'error': str(e)},
                status='FAILED'
            )
            
            return Response(
                {'error': str(e)}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    def _simulate_inference(self, input_data):
        """
        Simulated inference processing
        """
        # Placeholder for actual model inference logic
        # This would typically call the model's predict method
        import random
        
        # Simulate processing time
        import time
        time.sleep(random.uniform(0.1, 1.0))
        
        return {
            'prediction': random.choice(['positive', 'negative']),
            'confidence': round(random.random(), 2)
        }
