from django.urls import path
from . import views

app_name = 'chatbot'

urlpatterns = [
    path('session/', views.ChatSessionCreateView.as_view(), name='session'),
    path('chat/', views.DirectChatView.as_view(), name='chat'),
    path('message/<uuid:session_id>/', views.ChatMessageCreateView.as_view(), name='message'),
    path('order-intelligence/<str:order_number>/', views.OrderIntelligenceView.as_view(), name='order-intelligence'),
]
