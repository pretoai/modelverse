from typing import Any, Dict
from django.utils import timezone
import psutil

class MetricsService:
    def calculate_metrics(
        self,
        model: 'AIModel',
        input_data: Any,
        output_data: Any,
        start_time: timezone.datetime,
        end_time: timezone.datetime
    ) -> Dict:
        """
        Calculate performance metrics for a model inference run.
        Returns a dictionary containing various metrics.
        """
        metrics = {
            'latency_ms': self._calculate_latency(start_time, end_time)
        }

        # Add token usage for text models
        if model.metadata.get('input_type') == 'text':
            metrics['token_usage'] = self._calculate_token_usage(
                input_data,
                output_data
            )

        # Add confidence score if available
        if hasattr(output_data, 'confidence'):
            metrics['confidence_score'] = output_data.confidence

        # Add resource usage metrics
        metrics['resource_usage'] = self._get_resource_usage()

        return metrics

    def _calculate_latency(
        self,
        start_time: timezone.datetime,
        end_time: timezone.datetime
    ) -> float:
        """Calculate latency in milliseconds"""
        delta = end_time - start_time
        return delta.total_seconds() * 1000

    def _calculate_token_usage(
        self,
        input_text: str,
        output_text: str
    ) -> Dict[str, int]:
        """Calculate token usage for text models"""
        # This is a simplified implementation
        # In practice, you'd use a proper tokenizer
        input_tokens = len(input_text.split())
        output_tokens = len(output_text.split())
        
        return {
            'input_tokens': input_tokens,
            'output_tokens': output_tokens,
            'total_tokens': input_tokens + output_tokens
        }

    def _get_resource_usage(self) -> Dict[str, float]:
        """Get current system resource usage"""
        return {
            'cpu_percent': psutil.cpu_percent(),
            'memory_percent': psutil.virtual_memory().percent,
            'disk_percent': psutil.disk_usage('/').percent
        }
