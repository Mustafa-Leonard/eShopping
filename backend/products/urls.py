"""
Products — URL Configuration
"""

from django.urls import path
from . import views

app_name = 'products'

urlpatterns = [
    # ─── Public Catalog ───────────────────────────────────────
    path('', views.ProductListView.as_view(), name='product-list'),
    path('featured/', views.featured_products, name='product-featured'),
    path('trending/', views.trending_products, name='product-trending'),
    path('<slug:slug>/', views.ProductDetailView.as_view(), name='product-detail'),

    # ─── Public Taxonomy ──────────────────────────────────────
    path('catalog/categories/', views.CategoryListView.as_view(), name='category-list'),
    path('catalog/brands/', views.BrandListView.as_view(), name='brand-list'),
    
    # Aliases for compatibility
    path('categories/', views.CategoryListView.as_view(), name='category-list-alias'),
    path('brands/', views.BrandListView.as_view(), name='brand-list-alias'),

    # ─── Admin Product Endpoints ──────────────────────────────
    path('admin/products/', views.AdminProductListCreateView.as_view(), name='admin-product-list'),
    path('admin/products/bulk-upload/', views.ProductBulkUploadView.as_view(), name='admin-product-bulk-upload'),
    path('admin/products/<slug:slug>/', views.AdminProductDetailView.as_view(), name='admin-product-detail'),

    # ─── Admin Category Endpoints ─────────────────────────────
    path('admin/categories/', views.AdminCategoryListCreateView.as_view(), name='admin-category-list'),
    path('admin/categories/<int:pk>/', views.AdminCategoryDetailView.as_view(), name='admin-category-detail'),

    # ─── Admin Brand Endpoints ────────────────────────────────
    path('admin/brands/', views.AdminBrandListCreateView.as_view(), name='admin-brand-list'),
    path('admin/brands/<int:pk>/', views.AdminBrandDetailView.as_view(), name='admin-brand-detail'),
]
