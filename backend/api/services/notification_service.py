from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from typing import Dict, Any, Optional
from django.contrib.auth import get_user_model

User = get_user_model()

class NotificationService:
    def __init__(self):
        self.channel_layer = get_channel_layer()

    def send_notification(
        self,
        user_id: int,
        notification_type: str,
        message: str,
        data: Optional[Dict[str, Any]] = None
    ):
        """
        Send a real-time notification to a specific user
        """
        async_to_sync(self.channel_layer.group_send)(
            f'notifications_{user_id}',
            {
                'type': 'notification',
                'notification_type': notification_type,
                'message': message,
                'data': data or {}
            }
        )

    def send_discussion_message(
        self,
        discussion_id: int,
        user_id: int,
        message: str
    ):
        """
        Send a message to all users in a discussion
        """
        user = User.objects.get(id=user_id)
        async_to_sync(self.channel_layer.group_send)(
            f'discussion_{discussion_id}',
            {
                'type': 'chat.message',
                'message': message,
                'user_id': user.id,
                'username': user.username
            }
        )
