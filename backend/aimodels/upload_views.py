from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from rest_framework.parsers import MultiPartParser, FormParser
from django.shortcuts import get_object_or_404
from django.core.files.base import ContentFile
import json
import os

from .models import AIModel, ModelVersion
from .serializers import ModelVersionSerializer
from .upload_handlers import ChunkedUploadManager, ModelPreviewGenerator

class ChunkedUploadView(APIView):
    """Handle chunked uploads for model files"""
    parser_classes = [MultiPartParser, FormParser]
    permission_classes = [permissions.IsAuthenticated]
    
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.upload_manager = ChunkedUploadManager()
    
    def post(self, request, model_id):
        try:
            # Get the model
            model = get_object_or_404(AIModel, id=model_id)
            
            # Check permissions
            if model.creator != request.user and not request.user.is_staff:
                return Response(
                    {'error': 'You do not have permission to upload to this model'},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            # Get the chunk and metadata
            chunk = request.FILES.get('chunk')
            metadata = json.loads(request.POST.get('metadata', '{}'))
            
            if not chunk or not metadata:
                return Response(
                    {'error': 'Missing chunk or metadata'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Save the chunk
            result = self.upload_manager.save_chunk(chunk, metadata)
            
            return Response(result, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class CompleteUploadView(APIView):
    """Complete a chunked upload and create a model version"""
    permission_classes = [permissions.IsAuthenticated]
    
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.upload_manager = ChunkedUploadManager()
        self.preview_generator = ModelPreviewGenerator()
    
    def post(self, request, model_id):
        try:
            # Get the model
            model = get_object_or_404(AIModel, id=model_id)
            
            # Check permissions
            if model.creator != request.user and not request.user.is_staff:
                return Response(
                    {'error': 'You do not have permission to upload to this model'},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            # Get upload data
            upload_data = request.data
            upload_id = upload_data.get('uploadId')
            
            if not upload_id:
                return Response(
                    {'error': 'Missing upload ID'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Get metadata from the first chunk
            chunk_path = self.upload_manager.get_chunk_path(upload_id, 0)
            with open(chunk_path, 'rb') as f:
                metadata = json.loads(json.loads(f.read().decode())['metadata'])
            
            # Combine chunks into final file
            final_path = self.upload_manager.combine_chunks(
                upload_id,
                metadata['totalChunks'],
                metadata['originalName']
            )
            
            # Generate checksum
            checksum = self.upload_manager.calculate_checksum(final_path)
            
            # Generate model preview
            preview_data = self.preview_generator.generate_preview(final_path)
            
            # Create model version
            version_data = {
                'model': model,
                'version_number': upload_data.get('version_number', '1.0.0'),
                'changelog': upload_data.get('changelog', ''),
                'release_notes': upload_data.get('release_notes', ''),
                'is_active': upload_data.get('is_active', True),
                'checksum': checksum,
                'file_size': os.path.getsize(final_path)
            }
            
            # Create the version
            version = ModelVersion.objects.create(**version_data)
            
            # Move the file to its final location
            with open(final_path, 'rb') as f:
                version.model_file.save(metadata['originalName'], ContentFile(f.read()))
            
            # Clean up
            os.remove(final_path)
            self.upload_manager.cleanup_chunks(upload_id)
            
            return Response({
                'version': ModelVersionSerializer(version).data,
                'preview': preview_data
            }, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            # Clean up any remaining chunks
            if upload_id:
                self.upload_manager.cleanup_chunks(upload_id)
            
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class CancelUploadView(APIView):
    """Cancel an in-progress upload and clean up chunks"""
    permission_classes = [permissions.IsAuthenticated]
    
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.upload_manager = ChunkedUploadManager()
    
    def delete(self, request, model_id, upload_id):
        try:
            # Get the model
            model = get_object_or_404(AIModel, id=model_id)
            
            # Check permissions
            if model.creator != request.user and not request.user.is_staff:
                return Response(
                    {'error': 'You do not have permission to cancel this upload'},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            # Clean up chunks
            self.upload_manager.cleanup_chunks(upload_id)
            
            return Response(status=status.HTTP_204_NO_CONTENT)
            
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
