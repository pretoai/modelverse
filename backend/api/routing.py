from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    re_path(r'ws/discussions/(?P<discussion_id>\d+)/(?P<token>[^/]+)/$', consumers.DiscussionConsumer.as_asgi()),
    re_path(r'ws/notifications/(?P<token>[^/]+)/$', consumers.NotificationConsumer.as_asgi()),
]
