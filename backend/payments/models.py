import uuid
from django.db import models
from core.models import TimeStampedModel
from orders.models import Order
from accounts.models import User

class Payment(TimeStampedModel):
    """
    Payment record for an order.
    Supports multiple attempts and provider tracking.
    """
    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        COMPLETED = 'completed', 'Completed'
        FAILED = 'failed', 'Failed'
        REFUNDED = 'refunded', 'Refunded'

    class Provider(models.TextChoices):
        STRIPE = 'stripe', 'Stripe'
        PAYPAL = 'paypal', 'PayPal'
        MPESA = 'mpesa', 'M-Pesa'
        BANK_DEPOSIT = 'bank_deposit', 'Manual Bank Deposit'
        MOCK = 'mock', 'Mock Provider'

    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='payments')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='payments')
    transaction_id = models.CharField(max_length=100, unique=True, db_index=True)
    provider = models.CharField(max_length=20, choices=Provider.choices, default=Provider.MOCK)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(max_length=3, default='USD')
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING, db_index=True)
    provider_response = models.JSONField(default=dict, blank=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['order', 'status']),
            models.Index(fields=['transaction_id']),
        ]

    def __str__(self):
        return f'{self.provider} Payment {self.transaction_id} — {self.status}'
