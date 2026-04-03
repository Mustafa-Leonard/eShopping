from celery import shared_task
import logging

logger = logging.getLogger('eshopping')


@shared_task(name='orders.send_order_confirmation_email')
def send_order_confirmation_email(order_id: str):
    """Sends order confirmation email asynchronously."""
    from orders.models import Order
    from django.core.mail import send_mail
    from django.conf import settings
    try:
        order = Order.objects.select_related('user').prefetch_related('items').get(id=order_id)
        send_mail(
            subject=f'Order Confirmed — {order.order_number}',
            message=f'Thank you {order.user.first_name}!\n\nYour order {order.order_number} has been confirmed.\nTotal: ${order.total_amount}\n\nEShopping Team',
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[order.user.email],
            fail_silently=True,
        )
        logger.info(f'Order confirmation email sent for {order.order_number}')
    except Exception as e:
        logger.error(f'Failed to send order confirmation for {order_id}: {e}')


@shared_task(name='orders.process_order_fulfilled')
def process_order_fulfilled(order_id: str):
    """Deducts stock after order delivery confirmed."""
    from orders.models import Order, OrderItem
    from inventory.models import Inventory
    from django.db import transaction
    try:
        with transaction.atomic():
            order = Order.objects.prefetch_related('items').get(id=order_id)
            for item in order.items.all():
                try:
                    inv = Inventory.objects.get(product=item.product)
                    inv.deduct(item.quantity)
                except Inventory.DoesNotExist:
                    pass
    except Exception as e:
        logger.error(f'Failed to process fulfillment for order {order_id}: {e}')
