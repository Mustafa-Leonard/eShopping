"""
Orders — Order lifecycle models
"""

import uuid
from django.db import models
from django.core.validators import MinValueValidator
from core.models import TimeStampedModel
from accounts.models import User, Address
from products.models import Product


class Order(TimeStampedModel):
    """
    Master order record.
    Status flow: pending → confirmed → processing → shipped → delivered | cancelled | refunded
    """

    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        CONFIRMED = 'confirmed', 'Confirmed'
        PROCESSING = 'processing', 'Processing'
        SHIPPED = 'shipped', 'Shipped'
        DELIVERED = 'delivered', 'Delivered'
        CANCELLED = 'cancelled', 'Cancelled'
        REFUNDED = 'refunded', 'Refunded'

    class PaymentMethod(models.TextChoices):
        MPESA = 'mpesa', 'M-Pesa'
        BANK_TRANSFER = 'bank_transfer', 'Manual Bank Deposit'
        CARD = 'card', 'Credit/Debit Card'

    user = models.ForeignKey(User, on_delete=models.PROTECT, related_name='orders', db_index=True)
    order_number = models.CharField(max_length=50, unique=True, db_index=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING, db_index=True)
    payment_method = models.CharField(max_length=20, choices=PaymentMethod.choices, default=PaymentMethod.MPESA, db_index=True)
    
    # Link to Address (can be null if address is deleted)
    shipping_address = models.ForeignKey(
        Address, on_delete=models.SET_NULL, related_name='orders', null=True, blank=True
    )
    
    # Address Snapshot (persistent even if Address model is deleted)
    shipping_name = models.CharField(max_length=255, blank=True)
    shipping_street = models.CharField(max_length=255, blank=True)
    shipping_city = models.CharField(max_length=100, blank=True)
    shipping_state = models.CharField(max_length=100, blank=True)
    shipping_country = models.CharField(max_length=100, blank=True)
    shipping_postal_code = models.CharField(max_length=20, blank=True)

    subtotal = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    shipping_cost = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    discount_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    tax_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    notes = models.TextField(blank=True)
    metadata = models.JSONField(default=dict, blank=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'status']),
            models.Index(fields=['order_number']),
        ]

    def __str__(self):
        return f'Order {self.order_number} — {self.status}'

    def save(self, *args, **kwargs):
        if not self.order_number:
            self.order_number = self._generate_order_number()
        
        # Snapshot address details if not already done
        if self.shipping_address and not self.shipping_street:
            self.shipping_name = self.user.full_name
            self.shipping_street = self.shipping_address.street
            self.shipping_city = self.shipping_address.city
            self.shipping_state = self.shipping_address.state
            self.shipping_country = self.shipping_address.country
            self.shipping_postal_code = self.shipping_address.postal_code

        self.total_amount = self.subtotal + self.shipping_cost + self.tax_amount - self.discount_amount
        super().save(*args, **kwargs)

    @staticmethod
    def _generate_order_number() -> str:
        import random
        import string
        prefix = 'ESH'
        suffix = ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))
        return f'{prefix}-{suffix}'


class OrderItem(TimeStampedModel):
    """Line items within an order. Snapshot of product data at purchase time."""
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.PROTECT, related_name='order_items')
    product_name = models.CharField(max_length=300)  # Snapshot at time of purchase
    product_sku = models.CharField(max_length=100)
    unit_price = models.DecimalField(max_digits=12, decimal_places=2)
    quantity = models.PositiveIntegerField(validators=[MinValueValidator(1)])
    total_price = models.DecimalField(max_digits=12, decimal_places=2)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f'{self.quantity}x {self.product_name} in Order {self.order.order_number}'

    def save(self, *args, **kwargs):
        self.total_price = self.unit_price * self.quantity
        super().save(*args, **kwargs)


class OrderStatusHistory(TimeStampedModel):
    """Immutable history of all order status changes."""
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='status_history')
    from_status = models.CharField(max_length=20, blank=True)
    to_status = models.CharField(max_length=20)
    changed_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'Order {self.order.order_number}: {self.from_status} → {self.to_status}'
