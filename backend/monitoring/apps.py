from django.apps import AppConfig

class MonitoringConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'monitoring'
    verbose_name = 'System Monitoring'

    def ready(self):
        """
        Initialize monitoring when the app is ready
        """
        try:
            # Import signals
            import monitoring.signals

            # Set up Prometheus metrics
            from prometheus_client import Counter, Histogram
            from django.conf import settings

            # Define global metrics
            self.request_counter = Counter(
                'genai_platform_http_requests_total',
                'Total HTTP requests',
                ['method', 'endpoint', 'status']
            )

            self.request_latency = Histogram(
                'genai_platform_http_request_latency_seconds',
                'HTTP request latency in seconds',
                ['method', 'endpoint']
            )

            self.model_inference_latency = Histogram(
                'genai_platform_model_inference_latency_seconds',
                'Model inference latency in seconds',
                ['model_id', 'model_type']
            )

            self.active_websocket_connections = Counter(
                'genai_platform_active_websocket_connections',
                'Number of active WebSocket connections',
                ['connection_type']
            )

        except Exception as e:
            import logging
            logger = logging.getLogger(__name__)
            logger.error(f"Failed to initialize monitoring: {str(e)}")
