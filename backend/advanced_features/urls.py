from django.urls import path
from . import views

urlpatterns = [
    # Customer facing
    path('deals/', views.ActiveDealsListView.as_view(), name='active-deals'),
    path('ai-search/', views.AISearchView.as_view(), name='ai-search'),
    path('contact/', views.SupportMessageCreateView.as_view(), name='contact-us'),
    path('notifications/', views.NotificationListView.as_view(), name='notifications'),
    path('notifications/<uuid:pk>/', views.NotificationUpdateView.as_view(), name='notification-update'),
    
    # Admin endpoints
    path('admin/deals/', views.AdminDealsListView.as_view(), name='admin-deals'),
    path('admin/deals/<int:pk>/', views.AdminDealDetailView.as_view(), name='admin-deal-detail'),
    path('admin/analytics/', views.AdminAnalyticsListView.as_view(), name='admin-analytics'),
    path('admin/messages/', views.SupportMessageAdminListView.as_view(), name='admin-messages'),
    path('admin/messages/<uuid:pk>/', views.SupportMessageAdminDetailView.as_view(), name='admin-message-detail'),
    path('admin/notifications/', views.AdminNotificationListView.as_view(), name='admin-notifications'),
    path('admin/fraud/', views.AdminFraudFlagListView.as_view(), name='admin-fraud'),
    path('admin/fraud/<uuid:pk>/', views.AdminFraudFlagDetailView.as_view(), name='admin-fraud-detail'),
]
