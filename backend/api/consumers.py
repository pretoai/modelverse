from channels.generic.websocket import AsyncJsonWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model
from django.core.exceptions import ObjectDoesNotExist

User = get_user_model()

class BaseWebSocketConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        self.user = None
        self.room_group_name = None
        
        # Get token from query params
        token = self.scope['url_route']['kwargs'].get('token')
        if not token:
            await self.close()
            return

        # Authenticate user
        try:
            self.user = await self.get_user_from_token(token)
        except ObjectDoesNotExist:
            await self.close()
            return

        await self.accept()

    async def disconnect(self, close_code):
        if self.room_group_name:
            await self.channel_layer.group_discard(
                self.room_group_name,
                self.channel_name
            )

    @database_sync_to_async
    def get_user_from_token(self, token):
        # Implement your token validation logic here
        # This is just a placeholder
        return User.objects.get(auth_token=token)

class DiscussionConsumer(BaseWebSocketConsumer):
    async def connect(self):
        await super().connect()
        if not self.user:
            return

        self.discussion_id = self.scope['url_route']['kwargs'].get('discussion_id')
        if not self.discussion_id:
            await self.close()
            return

        self.room_group_name = f'discussion_{self.discussion_id}'
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

    async def receive_json(self, content):
        message_type = content.get('type')
        if message_type == 'chat_message':
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'chat.message',
                    'message': content.get('message'),
                    'user_id': self.user.id,
                    'username': self.user.username
                }
            )

    async def chat_message(self, event):
        await self.send_json({
            'type': 'chat.message',
            'message': event['message'],
            'user_id': event['user_id'],
            'username': event['username']
        })

class NotificationConsumer(BaseWebSocketConsumer):
    async def connect(self):
        await super().connect()
        if not self.user:
            return

        self.room_group_name = f'notifications_{self.user.id}'
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

    async def notification(self, event):
        await self.send_json({
            'type': 'notification',
            'notification_type': event['notification_type'],
            'message': event['message'],
            'data': event.get('data', {})
        })
