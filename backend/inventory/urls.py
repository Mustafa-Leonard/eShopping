from django.urls import path
from . import views

app_name = 'inventory'

urlpatterns = [
    path('', views.InventoryListView.as_view(), name='inventory-list'),
    path('<uuid:pk>/', views.InventoryDetailView.as_view(), name='inventory-detail'),
    path('<uuid:inventory_id>/movements/', views.StockMovementListView.as_view(), name='stock-movements'),
]
