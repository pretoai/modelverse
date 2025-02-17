import os
import hashlib
import json
from typing import Dict, Any
from django.conf import settings
from django.core.files.storage import default_storage
from django.core.files.base import ContentFile
from .models import AIModel, ModelVersion

class ChunkedUploadManager:
    """Handles chunked file uploads for model files"""
    
    CHUNK_FOLDER = 'temp_chunks'
    
    def __init__(self):
        self.chunk_dir = os.path.join(settings.MEDIA_ROOT, self.CHUNK_FOLDER)
        os.makedirs(self.chunk_dir, exist_ok=True)
    
    def get_chunk_path(self, upload_id: str, chunk_index: int) -> str:
        """Get the path for a specific chunk file"""
        return os.path.join(self.chunk_dir, f"{upload_id}_{chunk_index}")
    
    def save_chunk(self, chunk: ContentFile, metadata: Dict[str, Any]) -> Dict[str, Any]:
        """Save a chunk of the uploaded file"""
        upload_id = metadata['uploadId']
        chunk_index = metadata['chunkIndex']
        chunk_path = self.get_chunk_path(upload_id, chunk_index)
        
        with default_storage.open(chunk_path, 'wb+') as destination:
            for chunk_data in chunk.chunks():
                destination.write(chunk_data)
        
        # Check if this was the last chunk
        is_complete = metadata['chunkIndex'] == metadata['totalChunks'] - 1
        
        return {
            'uploadId': upload_id,
            'chunkIndex': chunk_index,
            'received': True,
            'completed': is_complete
        }
    
    def combine_chunks(self, upload_id: str, total_chunks: int, original_name: str) -> str:
        """Combine all chunks into the final file"""
        final_path = os.path.join(settings.MEDIA_ROOT, 'model_versions', original_name)
        os.makedirs(os.path.dirname(final_path), exist_ok=True)
        
        # Combine chunks
        with open(final_path, 'wb') as destination:
            for i in range(total_chunks):
                chunk_path = self.get_chunk_path(upload_id, i)
                with open(chunk_path, 'rb') as chunk:
                    destination.write(chunk.read())
                # Clean up chunk
                os.remove(chunk_path)
        
        return final_path
    
    def calculate_checksum(self, file_path: str) -> str:
        """Calculate SHA-256 checksum of the file"""
        sha256_hash = hashlib.sha256()
        with open(file_path, "rb") as f:
            for byte_block in iter(lambda: f.read(4096), b""):
                sha256_hash.update(byte_block)
        return sha256_hash.hexdigest()
    
    def cleanup_chunks(self, upload_id: str):
        """Clean up any remaining chunks for an upload"""
        chunk_pattern = os.path.join(self.chunk_dir, f"{upload_id}_*")
        for chunk_file in os.listdir(self.chunk_dir):
            if chunk_file.startswith(f"{upload_id}_"):
                os.remove(os.path.join(self.chunk_dir, chunk_file))

class ModelPreviewGenerator:
    """Generates previews for different model file formats"""
    
    def analyze_h5_model(self, file_path: str) -> Dict[str, Any]:
        """Analyze H5 format models (Keras/TensorFlow)"""
        try:
            import h5py
            with h5py.File(file_path, 'r') as f:
                # Basic model information
                model_info = {
                    'format': 'h5',
                    'framework': 'Keras/TensorFlow',
                    'layers': len(f.keys()),
                    'attributes': list(f.attrs.keys())
                }
                return model_info
        except Exception as e:
            return {'error': str(e)}
    
    def analyze_pytorch_model(self, file_path: str) -> Dict[str, Any]:
        """Analyze PyTorch model files"""
        try:
            import torch
            model_data = torch.load(file_path, map_location='cpu')
            
            # Basic model information
            model_info = {
                'format': 'pytorch',
                'framework': 'PyTorch',
                'state_dict_keys': list(model_data.keys()) if isinstance(model_data, dict) else None
            }
            return model_info
        except Exception as e:
            return {'error': str(e)}
    
    def analyze_onnx_model(self, file_path: str) -> Dict[str, Any]:
        """Analyze ONNX model files"""
        try:
            import onnx
            model = onnx.load(file_path)
            
            # Basic model information
            model_info = {
                'format': 'onnx',
                'framework': 'ONNX',
                'ir_version': model.ir_version,
                'producer_name': model.producer_name,
                'inputs': [input.name for input in model.graph.input],
                'outputs': [output.name for output in model.graph.output]
            }
            return model_info
        except Exception as e:
            return {'error': str(e)}
    
    def generate_preview(self, file_path: str) -> Dict[str, Any]:
        """Generate preview based on file extension"""
        ext = os.path.splitext(file_path)[1].lower()
        
        if ext == '.h5':
            return self.analyze_h5_model(file_path)
        elif ext in ['.pt', '.pth']:
            return self.analyze_pytorch_model(file_path)
        elif ext == '.onnx':
            return self.analyze_onnx_model(file_path)
        else:
            return {'error': 'Unsupported file format'}
