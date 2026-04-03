"""
Core — URL patterns
"""

from django.urls import path
from . import views

app_name = 'core'

urlpatterns = [
    path('health/', views.health_check, name='health-check'),
    path('status/', views.system_status, name='system-status'),
    path('dashboard/stats/', views.dashboard_stats, name='dashboard-stats'),
    path('analytics/', views.analytics_data, name='analytics-data'),
    path('settings/', views.platform_settings_view, name='platform-settings'),
    path('newsletter/subscribe/', views.subscribe_newsletter, name='newsletter-subscribe'),
    path('logs/', views.AuditLogListView.as_view(), name='audit-logs'),
]
