import time
from django.apps import apps
from django.urls import resolve

class MonitoringMiddleware:
    """
    Middleware to monitor request metrics
    """
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # Start timer
        start_time = time.time()

        # Get the monitoring app config
        monitoring_config = apps.get_app_config('monitoring')

        # Process the request
        response = self.get_response(request)

        # Calculate request duration
        duration = time.time() - start_time

        try:
            # Get request path and method
            url_name = resolve(request.path_info).url_name or 'unknown'
            method = request.method.lower()

            # Increment request counter
            monitoring_config.request_counter.labels(
                method=method,
                endpoint=url_name,
                status=response.status_code
            ).inc()

            # Record request latency
            monitoring_config.request_latency.labels(
                method=method,
                endpoint=url_name
            ).observe(duration)

        except Exception as e:
            import logging
            logger = logging.getLogger(__name__)
            logger.error(f"Error in monitoring middleware: {str(e)}")

        return response
