from rest_framework import generics, permissions
from .models import Review
from .serializers import ReviewSerializer

class ReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = ReviewSerializer
    
    def get_queryset(self):
        product_id = self.request.query_params.get('product_id')
        mine = self.request.query_params.get('mine')
        
        if mine and self.request.user.is_authenticated:
            return Review.objects.filter(user=self.request.user).order_by('-created_at')
            
        qs = Review.objects.filter(is_approved=True)
        if product_id:
            qs = qs.filter(product_id=product_id)
        return qs.order_by('-created_at')

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class ReviewDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Review.objects.all()
    serializer_class = ReviewSerializer
    
    def get_permissions(self):
        if self.request.method in ['PUT', 'PATCH', 'DELETE']:
            from core.permissions import IsOwnerOrAdmin
            return [IsOwnerOrAdmin()]
        return [permissions.AllowAny()]
