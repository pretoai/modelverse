from django.urls import path
from .views import (
    ModelUploadView,
    ModelListView,
    ModelDetailView,
    ModelPerformanceMetricView,
    ModelVersionView,
    ModelValidationView,
    ModelSearchView,
    ModelSearchTypeaheadView,
    TrendingModelsView
)
from .upload_views import (
    ChunkedUploadView,
    CompleteUploadView,
    CancelUploadView
)

urlpatterns = [
    # Model Upload and Listing
    path('', ModelListView.as_view({
        'get': 'list',
        'post': 'create'
    }), name='model-list'),
    path('upload/', ModelUploadView.as_view(), name='model-upload'),
    
    # Model Details and Management
    path('<uuid:model_id>/', ModelDetailView.as_view(), name='model-detail'),
    
    # Performance Metrics
    path('<uuid:model_id>/metrics/', ModelPerformanceMetricView.as_view(), name='model-metrics'),
    
    # Versioning and Uploads
    path('<uuid:model_id>/versions/', ModelVersionView.as_view(), name='model_versions'),
    path('<uuid:model_id>/versions/chunk/', ChunkedUploadView.as_view(), name='model_version_chunk_upload'),
    path('<uuid:model_id>/versions/complete/', CompleteUploadView.as_view(), name='model_version_complete_upload'),
    path('<uuid:model_id>/versions/cancel/<str:upload_id>/', CancelUploadView.as_view(), name='model_version_cancel_upload'),
    
    # Validation (Admin Only)
    path('<uuid:model_id>/validate/', ModelValidationView.as_view(), name='model_validation'),
    
    # Search
    path('search/', ModelSearchView.as_view(), name='model_search'),
    path('search/typeahead/', ModelSearchTypeaheadView.as_view(), name='model_search_typeahead'),
    
    # Trending
    path('trending/', TrendingModelsView.as_view(), name='trending-models'),
]
