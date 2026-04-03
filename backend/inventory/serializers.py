from rest_framework import serializers
from .models import Inventory, StockMovement


class InventorySerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_sku = serializers.CharField(source='product.sku', read_only=True)
    available_quantity = serializers.ReadOnlyField()
    is_in_stock = serializers.ReadOnlyField()
    is_low_stock = serializers.ReadOnlyField()

    class Meta:
        model = Inventory
        fields = [
            'id', 'product', 'product_name', 'product_sku', 'quantity', 'reserved',
            'available_quantity', 'is_in_stock', 'is_low_stock',
            'low_stock_threshold', 'track_quantity', 'updated_at',
        ]
        read_only_fields = ['id', 'reserved', 'updated_at']


class StockMovementSerializer(serializers.ModelSerializer):
    class Meta:
        model = StockMovement
        fields = ['id', 'movement_type', 'quantity_change', 'balance_after', 'reference', 'notes', 'created_at']
        read_only_fields = ['id', 'created_at']
