from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Wishlist, WishlistItem
from .serializers import WishlistSerializer, WishlistItemSerializer
from products.models import Product

class WishlistDetailView(generics.RetrieveAPIView):
    """Get the current user's wishlist."""
    serializer_class = WishlistSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        wishlist, _ = Wishlist.objects.get_or_create(user=self.request.user)
        return wishlist

class ToggleWishlistItemView(APIView):
    """Add or remove a product from the wishlist."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, product_id):
        wishlist, _ = Wishlist.objects.get_or_create(user=self.request.user)
        try:
            product = Product.objects.get(id=product_id)
        except Product.DoesNotExist:
            return Response({"error": "Product not found"}, status=status.HTTP_404_NOT_FOUND)

        item, created = WishlistItem.objects.get_or_create(wishlist=wishlist, product=product)
        
        if not created:
            item.delete()
            return Response({"message": "Product removed from wishlist", "added": False}, status=status.HTTP_200_OK)
        
        return Response({"message": "Product added to wishlist", "added": True}, status=status.HTTP_201_CREATED)
