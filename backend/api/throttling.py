from rest_framework.throttling import UserRateThrottle

class CommentRateThrottle(UserRateThrottle):
    rate = '10/minute'  # Allow 10 comments per minute per user

class UpvoteRateThrottle(UserRateThrottle):
    rate = '30/minute'  # Allow 30 upvotes per minute per user
