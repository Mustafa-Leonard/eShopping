import uuid
from django.db import models
from django.conf import settings
from core.models import TimeStampedModel

class ChatSession(TimeStampedModel):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='chat_sessions', null=True, blank=True)
    session_id = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"ChatSession {self.session_id}"

class ChatMessage(TimeStampedModel):
    session = models.ForeignKey(ChatSession, on_delete=models.CASCADE, related_name='messages')
    sender = models.CharField(max_length=20, choices=[('user', 'User'), ('ai', 'AI')])
    message = models.TextField()

    def __str__(self):
        return f"{self.sender}: {self.message[:50]}"
