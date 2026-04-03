"""
Products — Celery Tasks (async ops)
"""

from celery import shared_task
import logging

logger = logging.getLogger('eshopping')


@shared_task(name='products.increment_view_count')
def increment_view_count(product_id: str):
    """Increments product view count asynchronously to avoid write hotspots."""
    from .models import Product
    try:
        Product.objects.filter(id=product_id).update(view_count=models.F('view_count') + 1)
    except Exception as e:
        logger.error(f'Failed to increment view count for product {product_id}: {e}')


# Fix missing import
from django.db import models


@shared_task(name='products.update_product_rating')
def update_product_rating(product_id: str):
    """Recalculates product average rating and review count from reviews table."""
    from .models import Product
    from reviews.models import Review
    from django.db.models import Avg, Count

    try:
        stats = Review.objects.filter(
            product_id=product_id, is_approved=True
        ).aggregate(avg=Avg('rating'), count=Count('id'))

        Product.objects.filter(id=product_id).update(
            average_rating=stats['avg'] or 0,
            review_count=stats['count'],
        )
    except Exception as e:
        logger.error(f'Failed to update rating for product {product_id}: {e}')
