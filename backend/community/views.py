from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from django.core.exceptions import ObjectDoesNotExist
from django.db.models import Q, Avg

from .models import Discussion, DiscussionComment, ModelRating
from .serializers import (
    DiscussionSerializer, 
    DiscussionCommentSerializer, 
    ModelRatingSerializer,
)
from aimodels.models import AIModel
from users.models import CustomUser

class DiscussionListView(APIView):
    def get(self, request):
        # Filtering discussions
        query = request.query_params.get('query', '')
        category = request.query_params.get('category', '')
        model_id = request.query_params.get('model_id', '')
        
        discussions = Discussion.objects.filter(
            Q(title__icontains=query) | 
            Q(content__icontains=query)
        )
        
        if category:
            discussions = discussions.filter(category=category)
        
        if model_id:
            discussions = discussions.filter(related_model_id=model_id)
        
        serializer = DiscussionSerializer(discussions, many=True)
        return Response(serializer.data)
    
    def post(self, request):
        serializer = DiscussionSerializer(data=request.data)
        if serializer.is_valid():
            discussion = serializer.save(creator=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class DiscussionDetailView(APIView):
    def get(self, request, discussion_id):
        try:
            discussion = Discussion.objects.get(id=discussion_id)
            
            # Increment view count
            discussion.views_count += 1
            discussion.save()
            
            serializer = DiscussionSerializer(discussion)
            return Response(serializer.data)
        except ObjectDoesNotExist:
            return Response({'error': 'Discussion not found'}, status=status.HTTP_404_NOT_FOUND)
    
    def put(self, request, discussion_id):
        try:
            discussion = Discussion.objects.get(id=discussion_id)
            
            # Only creator can update
            if discussion.creator != request.user:
                return Response({'error': 'Unauthorized update'}, status=status.HTTP_403_FORBIDDEN)
            
            serializer = DiscussionSerializer(discussion, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except ObjectDoesNotExist:
            return Response({'error': 'Discussion not found'}, status=status.HTTP_404_NOT_FOUND)

class DiscussionCommentView(APIView):
    def post(self, request, discussion_id):
        try:
            discussion = Discussion.objects.get(id=discussion_id)
            
            serializer = DiscussionCommentSerializer(data=request.data)
            if serializer.is_valid():
                comment = serializer.save(
                    creator=request.user, 
                    discussion=discussion
                )
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except ObjectDoesNotExist:
            return Response({'error': 'Discussion not found'}, status=status.HTTP_404_NOT_FOUND)

class ModelRatingView(APIView):
    def post(self, request, model_id):
        try:
            model = AIModel.objects.get(id=model_id)
            
            # Check if user has already rated
            existing_rating = ModelRating.objects.filter(
                model=model,
                user=request.user
            ).first()
            
            if existing_rating:
                serializer = ModelRatingSerializer(existing_rating, data=request.data)
            else:
                serializer = ModelRatingSerializer(data=request.data)
            
            if serializer.is_valid():
                rating = serializer.save(
                    model=model,
                    user=request.user
                )
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
        except AIModel.DoesNotExist:
            return Response(
                {'error': 'Model not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )
