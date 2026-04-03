import logging
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from core.permissions import IsStaffUser, IsOwnerOrAdmin
from .models import Order, OrderStatusHistory
from .serializers import OrderSerializer, OrderCreateSerializer, OrderStatusHistorySerializer
from .services import OrderService

logger = logging.getLogger('eshopping')


class OrderListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return OrderCreateSerializer
        return OrderSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Order.objects.prefetch_related('items')
        if user.role == 'customer':
            qs = qs.filter(user=user)
        return qs.order_by('-created_at')

    def create(self, request, *args, **kwargs):
        serializer = OrderCreateSerializer(data=request.data)
        if not serializer.is_valid():
            logger.warning(f'[OrderCreate] Validation errors for {request.user.email}: {serializer.errors}')
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        try:
            order = OrderService.create_order(
                user=request.user,
                shipping_address_id=str(serializer.validated_data['shipping_address_id']),
                items=serializer.validated_data['items'],
                payment_method=serializer.validated_data.get('payment_method', 'card'),
                notes=serializer.validated_data.get('notes', ''),
            )
            return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)
        except ValueError as e:
            return Response({'error': {'code': 'order_error', 'message': str(e)}}, status=status.HTTP_400_BAD_REQUEST)


class OrderDetailView(generics.RetrieveAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        qs = Order.objects.prefetch_related('items', 'status_history')
        if user.role == 'customer':
            qs = qs.filter(user=user)
        return qs


class OrderStatusUpdateView(generics.GenericAPIView):
    """Staff/admin endpoint to update order status."""
    permission_classes = [IsStaffUser]
    serializer_class = OrderSerializer

    def patch(self, request, pk):
        new_status = request.data.get('status')
        notes = request.data.get('notes', '')
        if not new_status:
            return Response({'error': 'status field required.'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            order = OrderService.update_status(str(pk), new_status, request.user, notes)
            return Response(OrderSerializer(order).data)
        except ValueError as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
