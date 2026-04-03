"""
Inventory signals — auto-create Inventory record when a Product is created.
"""
import logging
from django.db.models.signals import post_save
from django.dispatch import receiver
from products.models import Product
from .models import Inventory

logger = logging.getLogger('eshopping')


@receiver(post_save, sender=Product)
def create_inventory_for_new_product(sender, instance, created, **kwargs):
    """
    Automatically creates a default Inventory record for every new Product.
    track_quantity defaults to True with 0 stock — admin should set proper levels.
    """
    if created:
        inventory, was_created = Inventory.objects.get_or_create(product=instance)
        if was_created:
            logger.info(
                f'[Inventory] Auto-created inventory record for new product '
                f'"{instance.name}" (id={instance.id}). '
                f'Remember to set stock levels in Admin > Inventory.'
            )
