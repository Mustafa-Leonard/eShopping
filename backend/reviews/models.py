from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from core.models import TimeStampedModel
from products.models import Product
from accounts.models import User

class Review(TimeStampedModel):
    """
    Product reviews and ratings.
    """
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='reviews')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reviews')
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    title = models.CharField(max_length=200, blank=True)
    comment = models.TextField()
    is_approved = models.BooleanField(default=True) # Could be set to False for moderation

    class Meta:
        ordering = ['-created_at']
        unique_together = ['product', 'user'] # One review per product per user
        indexes = [
            models.Index(fields=['product', 'is_approved']),
            models.Index(fields=['rating']),
        ]

    def __str__(self):
        return f'{self.rating}* by {self.user.email} on {self.product.name}'

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        # Trigger async rating update for product
        from products.tasks import update_product_rating
        update_product_rating.delay(str(self.product.id))
