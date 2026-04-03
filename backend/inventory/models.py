"""
Inventory — Stock tracking models
"""

import uuid
from django.db import models
from core.models import TimeStampedModel
from products.models import Product


class Inventory(TimeStampedModel):
    """Current stock levels. One per product variant."""
    product = models.OneToOneField(Product, on_delete=models.CASCADE, related_name='inventory')
    quantity = models.IntegerField(default=0)
    reserved = models.IntegerField(default=0, help_text='Quantity held for pending orders')
    low_stock_threshold = models.IntegerField(default=10)
    track_quantity = models.BooleanField(default=True)

    class Meta:
        verbose_name_plural = 'Inventories'
        indexes = [models.Index(fields=['quantity', 'reserved'])]

    def __str__(self):
        return f'{self.product.name}: {self.available_quantity} available'

    @property
    def available_quantity(self):
        return max(0, self.quantity - self.reserved)

    @property
    def is_in_stock(self):
        return self.available_quantity > 0 if self.track_quantity else True

    @property
    def is_low_stock(self):
        return 0 < self.available_quantity <= self.low_stock_threshold

    def reserve(self, qty: int) -> bool:
        """Attempt to reserve qty units. Returns True if successful."""
        if self.available_quantity >= qty:
            self.reserved += qty
            self.save(update_fields=['reserved'])
            return True
        return False

    def release(self, qty: int):
        """Release previously reserved units (order cancelled)."""
        self.reserved = max(0, self.reserved - qty)
        self.save(update_fields=['reserved'])

    def deduct(self, qty: int):
        """Deduct from actual stock after order confirmed."""
        self.quantity = max(0, self.quantity - qty)
        self.reserved = max(0, self.reserved - qty)
        self.save(update_fields=['quantity', 'reserved'])


class StockMovement(TimeStampedModel):
    """Immutable audit trail of all stock changes."""

    class MovementType(models.TextChoices):
        PURCHASE = 'purchase', 'Purchase'
        SALE = 'sale', 'Sale'
        RETURN = 'return', 'Return'
        ADJUSTMENT = 'adjustment', 'Adjustment'
        RESERVE = 'reserve', 'Reserve'

    inventory = models.ForeignKey(Inventory, on_delete=models.CASCADE, related_name='movements')
    movement_type = models.CharField(max_length=20, choices=MovementType.choices, db_index=True)
    quantity_change = models.IntegerField(help_text='Positive = added, Negative = removed')
    balance_after = models.IntegerField()
    reference = models.CharField(max_length=255, blank=True, help_text='Order ID, PO number, etc.')
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.movement_type} {self.quantity_change:+d} for {self.inventory.product.name}'
