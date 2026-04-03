import uuid
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from orders.models import Order
from .models import Payment
from .serializers import PaymentSerializer, PaymentInitiateSerializer

class PaymentInitiateView(generics.GenericAPIView):
    """
    Mock payment initiation. 
    In development, it instantly creates a successful payment.
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PaymentInitiateSerializer

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        try:
            order = Order.objects.get(id=serializer.validated_data['order_id'], user=request.user)
        except Order.DoesNotExist:
            return Response({'error': 'Order not found'}, status=status.HTTP_404_NOT_FOUND)

        if order.status != Order.Status.PENDING:
            return Response({'error': 'Order already processed'}, status=status.HTTP_400_BAD_REQUEST)

        # Mock payment creation
        transaction_id = f"TXN-{uuid.uuid4().hex[:10].upper()}"
        payment = Payment.objects.create(
            order=order,
            user=request.user,
            transaction_id=transaction_id,
            provider=serializer.validated_data['provider'],
            amount=order.total_amount,
            status=Payment.Status.COMPLETED # Auto-complete for mock
        )

        # Update order status to confirmed
        order.status = Order.Status.CONFIRMED
        order.save()

        return Response({
            'message': 'Payment successful (Mock)',
            'payment': PaymentSerializer(payment).data
        }, status=status.HTTP_201_CREATED)

class PaymentListView(generics.ListAPIView):
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Payment.objects.filter(user=self.request.user)
