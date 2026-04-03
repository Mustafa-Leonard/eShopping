from rest_framework import generics, permissions, status
from rest_framework.response import Response
from core.permissions import IsStaffUser
from .models import Inventory, StockMovement
from .serializers import InventorySerializer, StockMovementSerializer


class InventoryListView(generics.ListCreateAPIView):
    serializer_class = InventorySerializer
    permission_classes = [IsStaffUser]
    queryset = Inventory.objects.select_related('product').all()

class InventoryHealView(generics.GenericAPIView):
    """
    Creates missing inventory records for all products.
    """
    permission_classes = [IsStaffUser]

    def post(self, request):
        from products.models import Product
        products = Product.objects.all()
        created_count = 0
        for product in products:
            if not hasattr(product, 'inventory'):
                Inventory.objects.create(product=product)
                created_count += 1
        return Response({"message": f"Synchronized {created_count} missing nodes."}, status=200)


class InventoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = InventorySerializer
    permission_classes = [IsStaffUser]
    queryset = Inventory.objects.select_related('product').all()


class StockMovementListView(generics.ListAPIView):
    serializer_class = StockMovementSerializer
    permission_classes = [IsStaffUser]

    def get_queryset(self):
        inventory_id = self.kwargs.get('inventory_id')
        return StockMovement.objects.filter(inventory_id=inventory_id).order_by('-created_at')
