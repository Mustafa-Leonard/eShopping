from django.db import models
from core.models import TimeStampedModel
from products.models import Product
from accounts.models import User

class Recommendation(TimeStampedModel):
    """
    Stores AI-generated recommendations for users.
    Extensible for future AI engine integration.
    """
    class RecommendationType(models.TextChoices):
        SIMILAR_PRODUCT = 'similar', 'Similar Product'
        FREQUENTLY_BOUGHT_TOGETHER = 'bought_together', 'Frequently Bought Together'
        PERSONALIZED = 'personalized', 'Personalized for User'

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='recommendations', null=True, blank=True)
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='recommended_as')
    score = models.FloatField(default=0, help_text="AI confidence score")
    rec_type = models.CharField(max_length=20, choices=RecommendationType.choices)
    context_data = models.JSONField(default=dict, blank=True)

    class Meta:
        ordering = ['-score', '-created_at']
        indexes = [
            models.Index(fields=['user', 'rec_type']),
            models.Index(fields=['score']),
        ]

    def __str__(self):
        return f'{self.rec_type} for {self.user.email if self.user else "Anonymous"}'
