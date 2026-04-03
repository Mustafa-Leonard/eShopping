from django.db import models
from core.models import TimeStampedModel
from accounts.models import User
from products.models import Product

class SearchAnalytics(TimeStampedModel):
    """
    AI Smart Search & Natural Language Search Tracking
    Tracks user search intent for predictive suggestions
    """
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    raw_query = models.CharField(max_length=500)
    ai_extracted_intent = models.CharField(max_length=200, blank=True)
    click_through_product = models.ForeignKey(Product, on_delete=models.SET_NULL, null=True, blank=True)
    is_voice_search = models.BooleanField(default=False)
    results_count = models.IntegerField(default=0)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'Search: "{self.raw_query}" by {self.user}'


class Deal(TimeStampedModel):
    """
    Personalized Deals Page Model
    """
    name = models.CharField(max_length=200)
    description = models.TextField()
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='exclusive_deals')
    target_users = models.ManyToManyField(User, blank=True, related_name='personalized_deals')
    discount_percentage = models.DecimalField(max_digits=5, decimal_places=2)
    ai_generated = models.BooleanField(default=False, help_text="Was this deal automatically created by AI predicting user behavior?")
    expires_at = models.DateTimeField()
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f'{self.name} - {self.discount_percentage}% OFF'


class ChatAssistantLog(TimeStampedModel):
    """
    AI Shopping Assistant History / Persona logs
    """
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    session_id = models.CharField(max_length=100)
    user_prompt = models.TextField()
    ai_response = models.TextField()
    tokens_used = models.IntegerField(default=0)
    suggested_products = models.ManyToManyField(Product, blank=True)
    
    def __str__(self):
        return f'Chat {self.session_id} - {self.created_at}'


class SavedPaymentMethod(TimeStampedModel):
    """
    Profile & Settings - Manage payment methods
    """
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='saved_payments')
    provider = models.CharField(max_length=50, choices=[('CARD', 'Credit/Debit Card'), ('MPESA', 'M-Pesa')])
    masked_number = models.CharField(max_length=20)
    token = models.CharField(max_length=255, help_text="Secure Token from Payment Gateway")
    is_default = models.BooleanField(default=False)
    expiry_date = models.CharField(max_length=7, blank=True) # MM/YYYY
    
    def save(self, *args, **kwargs):
        if self.is_default:
            SavedPaymentMethod.objects.filter(user=self.user, is_default=True).exclude(pk=self.id).update(is_default=False)
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.provider} ({self.masked_number}) for {self.user}'


class Notification(TimeStampedModel):
    """
    Notifications Center - Email/SMS/Push automation
    """
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    title = models.CharField(max_length=200)
    message = models.TextField()
    type = models.CharField(max_length=50, choices=[
        ('PRICE_DROP', 'Price Drop Alert'),
        ('ORDER_UPDATE', 'Order Update'),
        ('RESTOCK', 'Back in Stock'),
        ('SECURITY', 'Security Alert'),
        ('SUPPORT_MESSAGE', 'New Support Message')
    ])
    is_read = models.BooleanField(default=False)
    action_url = models.URLField(blank=True)

    def __str__(self):
        return f'[{self.type}] to {self.user}: {self.title}'


class FraudFlag(TimeStampedModel):
    """
    Fraud Detection Panel
    """
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    ip_address = models.GenericIPAddressField()
    risk_score = models.FloatField(help_text="0.0 to 1.0 AI Probability")
    reason = models.TextField()
    is_resolved = models.BooleanField(default=False)

    def __str__(self):
        return f'Fraud Flag ({self.risk_score}) on {self.ip_address}'


class SupportMessage(TimeStampedModel):
    """
    Customer Support Messages from Contact Form
    """
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    name = models.CharField(max_length=200)
    email = models.EmailField()
    subject = models.CharField(max_length=300)
    message = models.TextField()
    is_resolved = models.BooleanField(default=False)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'Message from {self.name}: {self.subject}'
