from django.shortcuts import get_object_or_404
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions, viewsets, filters
from rest_framework.parsers import MultiPartParser, FormParser
from django.core.exceptions import ObjectDoesNotExist
from django.db.models import Q, F, Count, ExpressionWrapper, DurationField, FloatField
from django.db.models.functions import Extract
from django.utils import timezone
from rest_framework.pagination import PageNumberPagination
from django.utils import timezone
from django.contrib.auth.models import User
from django.db.models import ExpressionWrapper, FloatField
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.pagination import PageNumberPagination

from .models import AIModel, ModelPerformanceMetric, ModelVersion, ModelUploadValidation
from .serializers import (
    AIModelSerializer, 
    ModelUploadSerializer, 
    ModelPerformanceMetricSerializer, 
    ModelVersionSerializer,
    ModelUploadValidationSerializer,
    TrendingModelSerializer
)
from .filters import AIModelFilter

class ModelUploadView(APIView):
    parser_classes = [MultiPartParser, FormParser]
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        serializer = ModelUploadSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            model = serializer.save()
            return Response(AIModelSerializer(model).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class ModelDetailView(APIView):
    permission_classes = [IsAuthenticatedOrReadOnly]
    
    def get(self, request, model_id):
        try:
            model = AIModel.objects.select_related(
                'creator', 
                'validation'
            ).prefetch_related(
                'versions',
                'performance_metrics'
            ).get(id=model_id)
            
            # Check model visibility
            if not model.is_public and model.creator != request.user:
                return Response(
                    {'error': 'You do not have permission to view this model'}, 
                    status=status.HTTP_403_FORBIDDEN
                )
            
            # Increment view counter
            AIModel.objects.filter(id=model_id).update(views=F('views') + 1)
            
            serializer = AIModelSerializer(model)
            return Response(serializer.data)
            
        except ObjectDoesNotExist:
            return Response(
                {'error': 'Model not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )
    
    def put(self, request, model_id):
        try:
            model = get_object_or_404(AIModel, id=model_id)
            
            # Check permissions
            if model.creator != request.user and not request.user.is_staff:
                return Response(
                    {'error': 'You do not have permission to update this model'}, 
                    status=status.HTTP_403_FORBIDDEN
                )
            
            serializer = AIModelSerializer(model, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
        except ObjectDoesNotExist:
            return Response(
                {'error': 'Model not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )
    
    def delete(self, request, model_id):
        try:
            model = get_object_or_404(AIModel, id=model_id)
            
            # Check permissions
            if model.creator != request.user and not request.user.is_staff:
                return Response(
                    {'error': 'You do not have permission to delete this model'}, 
                    status=status.HTTP_403_FORBIDDEN
                )
            
            model.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
            
        except ObjectDoesNotExist:
            return Response(
                {'error': 'Model not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )

class ModelVersionView(APIView):
    parser_classes = [MultiPartParser, FormParser]
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request, model_id):
        try:
            model = get_object_or_404(AIModel, id=model_id)
            if not model.is_public and model.creator != request.user:
                return Response(
                    {'error': 'You do not have permission to view this model\'s versions'}, 
                    status=status.HTTP_403_FORBIDDEN
                )
            
            versions = model.versions.all()
            serializer = ModelVersionSerializer(versions, many=True)
            return Response(serializer.data)
            
        except ObjectDoesNotExist:
            return Response(
                {'error': 'Model not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )
    
    def post(self, request, model_id):
        try:
            model = get_object_or_404(AIModel, id=model_id)
            
            # Check permissions
            if model.creator != request.user:
                return Response(
                    {'error': 'You do not have permission to add versions to this model'}, 
                    status=status.HTTP_403_FORBIDDEN
                )
            
            # Add model to the request data
            request.data['model'] = model.id
            
            serializer = ModelVersionSerializer(data=request.data)
            if serializer.is_valid():
                # Update previous versions
                model.versions.filter(is_active=True).update(is_active=False)
                
                # Save new version
                version = serializer.save()
                
                # Update model's version info
                model.version = version.version_number
                model.is_latest_version = True
                model.save()
                
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
        except ObjectDoesNotExist:
            return Response(
                {'error': 'Model not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )

class ModelPerformanceMetricView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request, model_id):
        try:
            model = get_object_or_404(AIModel, id=model_id)
            if not model.is_public and model.creator != request.user:
                return Response(
                    {'error': 'You do not have permission to view this model\'s metrics'}, 
                    status=status.HTTP_403_FORBIDDEN
                )
            
            metrics = model.performance_metrics.all()
            serializer = ModelPerformanceMetricSerializer(metrics, many=True)
            return Response(serializer.data)
            
        except ObjectDoesNotExist:
            return Response(
                {'error': 'Model not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )
    
    def post(self, request, model_id):
        try:
            model = get_object_or_404(AIModel, id=model_id)
            
            # Check permissions
            if model.creator != request.user:
                return Response(
                    {'error': 'You do not have permission to add metrics to this model'}, 
                    status=status.HTTP_403_FORBIDDEN
                )
            
            # Add model to the request data
            request.data['model'] = model.id
            
            serializer = ModelPerformanceMetricSerializer(data=request.data)
            if serializer.is_valid():
                metric = serializer.save()
                
                # Update model's accuracy if it's an accuracy metric
                if metric.metric_name.lower() == 'accuracy':
                    model.accuracy = metric.metric_value
                    model.save()
                
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
        except ObjectDoesNotExist:
            return Response(
                {'error': 'Model not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )

class ModelValidationView(APIView):
    permission_classes = [permissions.IsAdminUser]
    
    def get(self, request, model_id):
        try:
            model = get_object_or_404(AIModel, id=model_id)
            validation = model.validation
            serializer = ModelUploadValidationSerializer(validation)
            return Response(serializer.data)
            
        except ObjectDoesNotExist:
            return Response(
                {'error': 'Model not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )
    
    def post(self, request, model_id):
        try:
            model = get_object_or_404(AIModel, id=model_id)
            validation = model.validation
            
            serializer = ModelUploadValidationSerializer(
                validation, 
                data=request.data,
                partial=True
            )
            
            if serializer.is_valid():
                # Update validation
                validation = serializer.save(
                    validated_by=request.user,
                    validation_date=timezone.now()
                )
                
                # Update model verification status
                model.is_verified = validation.is_validated
                model.save()
                
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
        except ObjectDoesNotExist:
            return Response(
                {'error': 'Model not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )

from rest_framework.pagination import PageNumberPagination

class StandardResultsSetPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 100

class ModelListView(viewsets.ModelViewSet):
    queryset = AIModel.objects.select_related('creator', 'validation').prefetch_related('versions', 'performance_metrics')
    serializer_class = AIModelSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = AIModelFilter
    search_fields = ['name', 'description', 'tags']
    ordering_fields = ['created_at', 'rating', 'downloads', 'views', 'likes']
    ordering = ['-created_at']
    pagination_class = StandardResultsSetPagination
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by visibility
        if not self.request.user.is_authenticated:
            queryset = queryset.filter(is_public=True)
        else:
            queryset = queryset.filter(
                Q(is_public=True) | Q(creator=self.request.user)
            )
        
        return queryset
    
class TrendingModelsView(APIView):
    permission_classes = [IsAuthenticatedOrReadOnly]
    
    def get(self, request):
        thirty_days_ago = timezone.now() - timezone.timedelta(days=30)
        
        trending_models = AIModel.objects.filter(
            Q(created_at__gte=thirty_days_ago) | 
            Q(updated_at__gte=thirty_days_ago)
        ).annotate(
            days_since_creation=ExpressionWrapper(
                timezone.now() - F('created_at'),
                output_field=DurationField()
            )
        ).annotate(
            engagement_score=ExpressionWrapper(
                (F('views') + F('downloads') * 2 + F('likes') * 3) / 
                (1 + Extract('days_since_creation', 'day')),
                output_field=FloatField()
            )
        ).order_by('-engagement_score')[:10]
        
        serializer = TrendingModelSerializer(trending_models, many=True)
        return Response(serializer.data)

class ModelSearchView(APIView):
    """
    API View for searching and filtering AI models
    """
    def get(self, request):
        """
        Search and filter AI models
        """
        try:
            # Get search parameters
            query = request.query_params.get('query', '').strip()
            categories = request.query_params.getlist('category')
            tags = request.query_params.getlist('tag')
            contributor = request.query_params.get('contributor')
            model_size = request.query_params.get('size')
            framework = request.query_params.getlist('framework')
            license_type = request.query_params.getlist('license')
            
            # Start with all models
            queryset = AIModel.objects.all()
            
            # Apply filters
            if query:
                # Parse special syntax
                terms = []
                for term in query.split():
                    if term.startswith('#'):
                        tags.append(term[1:])
                    elif term.startswith('@'):
                        contributor = term[1:]
                    else:
                        terms.append(term)
                
                # Apply text search
                if terms:
                    text_query = ' '.join(terms)
                    queryset = queryset.filter(
                        Q(name__icontains=text_query) |
                        Q(description__icontains=text_query)
                    )
            
            if categories:
                queryset = queryset.filter(category__in=categories)
            
            if tags:
                queryset = queryset.filter(tags__name__in=tags)
            
            if contributor:
                queryset = queryset.filter(creator__username__icontains=contributor)
            
            if model_size:
                queryset = queryset.filter(size=model_size)
            
            if framework:
                queryset = queryset.filter(framework__in=framework)
            
            if license_type:
                queryset = queryset.filter(license_type__in=license_type)
            
            # Add annotation for trending score
            queryset = queryset.annotate(
                trending_score=Count('user_activities', 
                    filter=Q(
                        user_activities__created_at__gte=timezone.now() - timezone.timedelta(days=7)
                    )
                )
            ).order_by('-trending_score')
            
            # Paginate results
            paginator = PageNumberPagination()
            paginator.page_size = 12
            results = paginator.paginate_queryset(queryset, request)
            
            # Serialize and return
            serializer = AIModelSerializer(results, many=True)
            return paginator.get_paginated_response(serializer.data)
            
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class ModelSearchTypeaheadView(APIView):
    """
    API View for search typeahead suggestions
    """
    def get(self, request):
        """
        Get typeahead suggestions for search
        """
        try:
            query = request.query_params.get('query', '').strip()
            if not query:
                return Response({
                    'models': [],
                    'tags': [],
                    'contributors': []
                })
            
            if query.startswith('@'):
                # Contributor suggestions only
                contributor_query = query[1:]
                return Response({
                    'models': [],
                    'tags': [],
                    'contributors': list(User.objects.filter(
                        Q(username__icontains=contributor_query) | 
                        Q(first_name__icontains=contributor_query) |
                        Q(last_name__icontains=contributor_query)
                    ).annotate(
                        model_count=Count('models')
                    ).filter(
                        model_count__gt=0
                    ).values_list('username', flat=True)[:5])
                })
            
            # Get model names matching query
            model_suggestions = AIModel.objects.filter(
                name__icontains=query
            ).values_list('name', flat=True)[:5]
            
            # Get contributor names matching query
            contributor_suggestions = User.objects.filter(
                Q(username__icontains=query) | 
                Q(first_name__icontains=query) |
                Q(last_name__icontains=query)
            ).annotate(
                model_count=Count('models')
            ).filter(
                model_count__gt=0
            ).values_list('username', flat=True)[:5]
            
            return Response({
                'models': list(model_suggestions),
                'tags': list(),
                'contributors': list(contributor_suggestions)
            })
            
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
