"""
Orders — Service layer
Business logic decoupled from views.
"""

import logging
from decimal import Decimal
from django.db import transaction
from .models import Order, OrderItem, OrderStatusHistory
from accounts.models import Address
from products.models import Product
from inventory.models import Inventory

logger = logging.getLogger('eshopping')

SHIPPING_RATE = Decimal('500.00')  # Flat shipping rate — matches frontend
TAX_RATE = Decimal('0.16')       # 16% VAT — matches frontend


class OrderService:
    @staticmethod
    @transaction.atomic
    def create_order(user, shipping_address_id: str, items: list, payment_method: str = 'card', notes: str = '') -> Order:
        logger.info(f'[OrderService.create_order] Request from {user.email}')
        """
        Creates an order atomically:
        1. Validate address ownership
        2. Validate products exist and are active
        3. Reserve inventory
        4. Create order + items
        5. Trigger async tasks
        """
        # 1. Validate address
        try:
            address = Address.objects.get(id=shipping_address_id, user=user)
        except Address.DoesNotExist:
            raise ValueError('Shipping address not found.')

        # 2. Validate products and compute subtotal
        order_items = []
        subtotal = Decimal('0.00')

        for item_data in items:
            product_id = item_data['product_id']
            quantity = int(item_data['quantity'])

            try:
                product = Product.objects.select_for_update().get(
                    id=product_id, status='active'
                )
            except Product.DoesNotExist:
                raise ValueError(f'Product {product_id} not found or unavailable.')

            # 3. Reserve inventory
            try:
                inventory = Inventory.objects.select_for_update().get(product=product)
            except Inventory.DoesNotExist:
                # Auto-create inventory record with tracking disabled so orders aren't blocked.
                # Admins should configure proper stock levels in the admin panel.
                logger.warning(
                    f'[OrderService] No inventory record for "{product.name}" (id={product.id}). '
                    f'Auto-creating with track_quantity=False. Please configure stock in Admin.'
                )
                inventory = Inventory.objects.create(product=product, track_quantity=False)

            if inventory.track_quantity and not inventory.reserve(quantity):
                raise ValueError(f'Insufficient stock for "{product.name}".')

            line_total = product.price * quantity
            subtotal += line_total
            order_items.append({
                'product': product,
                'product_name': product.name,
                'product_sku': product.sku,
                'unit_price': product.price,
                'quantity': quantity,
                'total_price': line_total,
            })

        # 4. Create order
        shipping_cost = SHIPPING_RATE
        tax_amount = subtotal * TAX_RATE
        total_amount = subtotal + shipping_cost + tax_amount

        order = Order.objects.create(
            user=user,
            shipping_address=address,
            subtotal=subtotal,
            shipping_cost=shipping_cost,
            tax_amount=tax_amount,
            total_amount=total_amount,
            payment_method=payment_method,
            notes=notes,
        )

        for item_data in order_items:
            OrderItem.objects.create(order=order, **item_data)

        OrderStatusHistory.objects.create(
            order=order,
            to_status=order.status,
            notes='Order created.',
        )

        # 5. Async tasks
        from orders.tasks import send_order_confirmation_email
        send_order_confirmation_email.delay(str(order.id))

        logger.info(f'Order {order.order_number} created for user {user.email}')
        return order

    @staticmethod
    @transaction.atomic
    def update_status(order_id: str, new_status: str, user, notes: str = '') -> Order:
        """Updates order status with history record and WebSocket broadcast."""
        try:
            order = Order.objects.select_for_update().get(id=order_id)
        except Order.DoesNotExist:
            raise ValueError('Order not found.')

        old_status = order.status
        order.status = new_status
        order.save(update_fields=['status'])

        OrderStatusHistory.objects.create(
            order=order,
            from_status=old_status,
            to_status=new_status,
            changed_by=user,
            notes=notes,
        )

        # Broadcast via WebSocket
        from channels.layers import get_channel_layer
        from asgiref.sync import async_to_sync
        try:
            channel_layer = get_channel_layer()
            async_to_sync(channel_layer.group_send)(
                f'order_{order.id}',
                {
                    'type': 'order_status_update',
                    'status': new_status,
                    'message': f'Your order is now {new_status}.',
                }
            )
        except Exception as e:
            logger.warning(f'WebSocket broadcast failed: {e}')

        return order
