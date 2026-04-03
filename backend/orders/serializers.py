from rest_framework import serializers
from .models import Order, OrderItem, OrderStatusHistory
from accounts.serializers import AddressSerializer
from products.serializers import ProductListSerializer


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'product_name', 'product_sku', 'unit_price', 'quantity', 'total_price']
        read_only_fields = ['id', 'total_price', 'product_name', 'product_sku']


class OrderCreateSerializer(serializers.Serializer):
    """Input serializer for creating orders from cart."""
    shipping_address_id = serializers.UUIDField()
    items = serializers.ListField(child=serializers.DictField(), min_length=1)
    payment_method = serializers.ChoiceField(choices=Order.PaymentMethod.choices, default=Order.PaymentMethod.CARD)
    notes = serializers.CharField(required=False, allow_blank=True)

    def validate_items(self, value):
        for item in value:
            if 'product_id' not in item or 'quantity' not in item:
                raise serializers.ValidationError('Each item must have product_id and quantity.')
            if int(item['quantity']) < 1:
                raise serializers.ValidationError('Quantity must be at least 1.')
        return value


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'status', 'status_display', 'payment_method',
            'items', 'subtotal', 'shipping_cost', 'discount_amount',
            'tax_amount', 'total_amount', 'notes', 'created_at',
            'shipping_name', 'shipping_street', 'shipping_city',
            'shipping_state', 'shipping_country', 'shipping_postal_code',
        ]
        read_only_fields = fields


class OrderStatusHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderStatusHistory
        fields = ['id', 'from_status', 'to_status', 'notes', 'created_at']
