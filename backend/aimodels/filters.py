import django_filters
from .models import AIModel

class AIModelFilter(django_filters.FilterSet):
    min_rating = django_filters.NumberFilter(field_name="rating", lookup_expr='gte')
    max_rating = django_filters.NumberFilter(field_name="rating", lookup_expr='lte')
    min_downloads = django_filters.NumberFilter(field_name="downloads", lookup_expr='gte')
    max_downloads = django_filters.NumberFilter(field_name="downloads", lookup_expr='lte')
    created_after = django_filters.DateTimeFilter(field_name="created_at", lookup_expr='gte')
    created_before = django_filters.DateTimeFilter(field_name="created_at", lookup_expr='lte')
    
    class Meta:
        model = AIModel
        fields = {
            'name': ['exact', 'icontains'],
            'description': ['icontains'],
            'model_type': ['exact', 'in'],
            'framework': ['exact', 'in'],
            'integration_type': ['exact'],
            'license_type': ['exact', 'in']
        }
