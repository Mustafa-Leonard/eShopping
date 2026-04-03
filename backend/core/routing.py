"""
Core — WebSocket URL routing for Django Channels
"""

from django.urls import re_path
from core import consumers

websocket_urlpatterns = [
    re_path(r'ws/notifications/$', consumers.NotificationConsumer.as_asgi()),
    re_path(r'ws/orders/(?P<order_id>[^/]+)/$', consumers.OrderStatusConsumer.as_asgi()),
]
