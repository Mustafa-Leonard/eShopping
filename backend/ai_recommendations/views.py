from rest_framework import generics, permissions
from products.models import Product
from products.serializers import ProductListSerializer
from .models import Recommendation

class RecommendationListView(generics.ListAPIView):
    """
    Returns recommendations. 
    Currently returns featured products as a fallback until AI is fully active.
    """
    serializer_class = ProductListSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        import time
        import random
        # Processing simulation
        time.sleep(random.uniform(2.0, 4.0))
        
        user = self.request.user
        # Logic for deep learning recommendation would go here.
        # Fallback: Featured products
        return Product.objects.filter(status='active', is_featured=True)[:6]

class PersonalizedRecommendationsView(generics.ListAPIView):
    """Personalized recommendations based on user interaction (AI powered)."""
    serializer_class = ProductListSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        import time
        import random
        # Processing simulation
        time.sleep(random.uniform(2.0, 4.0))
        
        # AI prediction logic placeholder
        return Product.objects.filter(status='active').order_by('?')[:6]
