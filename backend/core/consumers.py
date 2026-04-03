"""
Core — WebSocket Consumers
Real-time notifications and order status updates.
"""

import json
import logging
from channels.generic.websocket import AsyncWebsocketConsumer

logger = logging.getLogger('eshopping')


class NotificationConsumer(AsyncWebsocketConsumer):
    """
    Global user notification channel.
    Authenticated users receive order updates, promotions, etc.
    """

    async def connect(self):
        user = self.scope.get('user')
        if not user or not user.is_authenticated:
            await self.close(code=4001)
            return

        self.user_group = f'user_{user.id}'
        await self.channel_layer.group_add(self.user_group, self.channel_name)
        await self.accept()
        logger.info(f'WebSocket connected: user={user.id}')

    async def disconnect(self, close_code):
        if hasattr(self, 'user_group'):
            await self.channel_layer.group_discard(self.user_group, self.channel_name)

    async def notification_message(self, event):
        """Handles messages broadcast to user group."""
        await self.send(text_data=json.dumps({
            'type': 'notification',
            'payload': event.get('payload', {}),
        }))


class OrderStatusConsumer(AsyncWebsocketConsumer):
    """
    Order-specific real-time status channel.
    Clients subscribe to updates for a given order ID.
    """

    async def connect(self):
        user = self.scope.get('user')
        if not user or not user.is_authenticated:
            await self.close(code=4001)
            return

        self.order_id = self.scope['url_route']['kwargs']['order_id']
        self.order_group = f'order_{self.order_id}'
        await self.channel_layer.group_add(self.order_group, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        if hasattr(self, 'order_group'):
            await self.channel_layer.group_discard(self.order_group, self.channel_name)

    async def order_status_update(self, event):
        """Handles order status broadcast events."""
        await self.send(text_data=json.dumps({
            'type': 'order_status',
            'order_id': self.order_id,
            'status': event.get('status'),
            'message': event.get('message', ''),
        }))
