from django.urls import path
from . import views

app_name = 'wishlist'

urlpatterns = [
    path('me/', views.WishlistDetailView.as_view(), name='wishlist-detail'),
    path('toggle/<uuid:product_id>/', views.ToggleWishlistItemView.as_view(), name='wishlist-toggle'),
]
