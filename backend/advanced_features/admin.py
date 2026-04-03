from django.contrib import admin
from .models import SearchAnalytics, Deal, ChatAssistantLog, SavedPaymentMethod, Notification, FraudFlag, SupportMessage

@admin.register(SearchAnalytics)
class SearchAnalyticsAdmin(admin.ModelAdmin):
    list_display = ('raw_query', 'user', 'ai_extracted_intent', 'is_voice_search', 'created_at')
    list_filter = ('is_voice_search', 'created_at')

@admin.register(Deal)
class DealAdmin(admin.ModelAdmin):
    list_display = ('name', 'product', 'discount_percentage', 'ai_generated', 'expires_at', 'is_active')
    list_filter = ('ai_generated', 'is_active', 'expires_at')

@admin.register(ChatAssistantLog)
class ChatAssistantLogAdmin(admin.ModelAdmin):
    list_display = ('session_id', 'user', 'tokens_used', 'created_at')
    search_fields = ('session_id', 'user_prompt', 'ai_response')

@admin.register(SavedPaymentMethod)
class SavedPaymentMethodAdmin(admin.ModelAdmin):
    list_display = ('provider', 'masked_number', 'user', 'is_default')

@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('type', 'title', 'user', 'is_read', 'created_at')
    list_filter = ('type', 'is_read')

@admin.register(FraudFlag)
class FraudFlagAdmin(admin.ModelAdmin):
    list_display = ('ip_address', 'user', 'risk_score', 'is_resolved', 'created_at')
    list_filter = ('is_resolved',)

@admin.register(SupportMessage)
class SupportMessageAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'subject', 'is_resolved', 'created_at')
    list_filter = ('is_resolved', 'created_at')
    search_fields = ('name', 'email', 'subject', 'message')

