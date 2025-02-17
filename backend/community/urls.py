from django.urls import path
from .views import (
    DiscussionListView,
    DiscussionDetailView,
    DiscussionCommentView,
    ModelRatingView,
)

urlpatterns = [
    # Discussions
    path('discussions/', DiscussionListView.as_view(), name='discussion_list'),
    path('discussions/<uuid:discussion_id>/', DiscussionDetailView.as_view(), name='discussion_detail'),
    path('discussions/<uuid:discussion_id>/comments/', DiscussionCommentView.as_view(), name='discussion_comments'),
    
    # Model Ratings
    path('models/<uuid:model_id>/rate/', ModelRatingView.as_view(), name='model_rating'),
]
