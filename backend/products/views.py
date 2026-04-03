import csv
import io
import logging
from django.db import transaction
from django.utils.text import slugify
from django.utils.decorators import method_decorator
from django.views.decorators.cache import cache_page
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Count, Q
from rest_framework import generics, permissions, filters, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from core.permissions import IsStaffUser, IsReadOnlyOrAdmin
from .models import Category, Brand, Product
from inventory.models import Inventory
from .serializers import (
    CategorySerializer, BrandSerializer,
    ProductListSerializer, ProductDetailSerializer, ProductWriteSerializer
)
from .filters import ProductFilter

logger = logging.getLogger('eshopping')

CACHE_TTL = 60 * 5  # 5 minutes


class CategoryListView(generics.ListAPIView):
    """Returns top-level categories with their children."""
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]
    queryset = Category.objects.filter(is_active=True, parent=None).annotate(
        product_count=Count('products', filter=Q(products__status='active'))
    ).prefetch_related('children').order_by('sort_order', 'name')

    def get(self, *args, **kwargs):
        return super().get(*args, **kwargs)


class BrandListView(generics.ListAPIView):
    serializer_class = BrandSerializer
    permission_classes = [permissions.AllowAny]
    queryset = Brand.objects.filter(is_active=True)
    filter_backends = [filters.SearchFilter]
    search_fields = ['name']

    def get(self, *args, **kwargs):
        return super().get(*args, **kwargs)


class ProductListView(generics.ListAPIView):
    """
    Public product listing with:
    - Filtering (category, brand, price, status)
    - Full-text search
    - Ordering (price, rating, date)
    - Pagination (20 items/page)
    """
    serializer_class = ProductListSerializer
    permission_classes = [permissions.AllowAny]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = ProductFilter
    search_fields = ['name', 'description', 'brand__name', 'tags']
    ordering_fields = ['price', 'average_rating', 'created_at', 'view_count']
    ordering = ['-created_at']

    def get(self, *args, **kwargs):
        return super().get(*args, **kwargs)

    def get_queryset(self):
        return Product.objects.filter(status='active').select_related(
            'category', 'brand'
        ).prefetch_related('images')


class ProductDetailView(generics.RetrieveAPIView):
    """
    Product detail. Increments view_count asynchronously.
    """
    serializer_class = ProductDetailSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'slug'

    def get_queryset(self):
        return Product.objects.filter(status='active').select_related(
            'category', 'brand'
        ).prefetch_related('images')

    def retrieve(self, request, *args, **kwargs):
        response = super().retrieve(request, *args, **kwargs)
        # Async increment view count
        try:
            from .tasks import increment_view_count
            increment_view_count.delay(str(self.get_object().id))
        except Exception:
            pass
        return response


class AdminProductListCreateView(generics.ListCreateAPIView):
    """Admin endpoint to manage products."""
    permission_classes = [IsStaffUser]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'sku']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.request.method == 'GET':
            return ProductListSerializer
        return ProductWriteSerializer

    def get_queryset(self):
        return Product.objects.all().select_related('category', 'brand').prefetch_related('images')

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            logger.warning(f'[AdminProductCreate] Validation errors: {serializer.errors}')
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)


class AdminProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Admin endpoint for single product CRUD."""
    permission_classes = [IsStaffUser]
    lookup_field = 'slug'

    def get_serializer_class(self):
        if self.request.method == 'GET':
            return ProductDetailSerializer
        return ProductWriteSerializer

    def get_queryset(self):
        return Product.objects.all().select_related('category', 'brand').prefetch_related('images')


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def featured_products(request):
    """Returns featured products for the homepage section. Fallback to latest if none featured."""
    featured = Product.objects.filter(
        status='active', is_featured=True
    ).select_related('category', 'brand').prefetch_related('images')[:8]
    
    # Fallback to latest products if none are marked as featured
    if not featured.exists():
        featured = Product.objects.filter(
            status='active'
        ).select_related('category', 'brand').prefetch_related('images').order_by('-created_at')[:8]
        
    serializer = ProductListSerializer(featured, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def trending_products(request):
    """Returns products with high view counts or recent activity."""
    trending = Product.objects.filter(
        status='active'
    ).select_related('category', 'brand').prefetch_related('images').order_by('-view_count', '-created_at')[:12]
    
    serializer = ProductListSerializer(trending, many=True, context={'request': request})
    return Response(serializer.data)


class AdminCategoryListCreateView(generics.ListCreateAPIView):
    """Admin: list all categories + create new ones."""
    serializer_class = CategorySerializer
    permission_classes = [IsStaffUser]
    queryset = Category.objects.all().annotate(
        product_count=Count('products', filter=Q(products__status='active'))
    ).prefetch_related('children')


class AdminCategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Admin: get, update, delete a category."""
    serializer_class = CategorySerializer
    permission_classes = [IsStaffUser]
    queryset = Category.objects.all()


class AdminBrandListCreateView(generics.ListCreateAPIView):
    serializer_class = BrandSerializer
    permission_classes = [IsStaffUser]
    queryset = Brand.objects.all()


class AdminBrandDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = BrandSerializer
    permission_classes = [IsStaffUser]
    queryset = Brand.objects.all()


class ProductBulkUploadView(generics.CreateAPIView):
    """
    Experimental Bulk Upload:
    Processes CSV payloads to inject multiple entities into the hardware grid.
    """
    permission_classes = [IsStaffUser]

    def post(self, request, *args, **kwargs):
        file = request.FILES.get('file')
        if not file:
            return Response({"error": "File missing."}, status=status.HTTP_400_BAD_REQUEST)
        
        if not file.name.endswith('.csv'):
            return Response({"error": "Protocol Incompatibility: Only .CSV extensions accepted."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            decoded_file = file.read().decode('utf-8')
            io_string = io.StringIO(decoded_file)
            reader = csv.DictReader(io_string)
        except Exception as e:
            return Response({"error": f"Decoding Error: {str(e)}"}, status=status.HTTP_400_BAD_REQUEST)

        results = {
            "created": 0,
            "updated": 0,
            "errors": []
        }

        with transaction.atomic():
            for row_idx, row in enumerate(reader, start=1):
                try:
                    name = row.get('name', '').strip()
                    sku = row.get('sku', '').strip()
                    category_slug = row.get('category_slug', '').strip()
                    brand_slug = row.get('brand_slug', '').strip()
                    price = row.get('price', '').strip()
                    
                    if not name or not sku:
                        results["errors"].append(f"Row {row_idx}: Entity Name/SKU missing.")
                        continue

                    # Find category
                    category = None
                    if category_slug:
                        category = Category.objects.filter(slug=category_slug).first()
                        if not category:
                             results["errors"].append(f"Row {row_idx}: Segment '{category_slug}' not found in registry.")
                             continue
                    else:
                        results["errors"].append(f"Row {row_idx}: Category Slug required.")
                        continue

                    # Handle Brand
                    brand = None
                    if brand_slug:
                        brand = Brand.objects.filter(slug=brand_slug).first()
                    
                    # Manage Product
                    product_data = {
                        'name': name,
                        'slug': row.get('slug') or slugify(name),
                        'category': category,
                        'brand': brand,
                        'price': price or 0,
                        'description': row.get('description', ''),
                        'short_description': row.get('short_description', ''),
                        'status': row.get('status', 'active').lower(),
                        'is_featured': row.get('is_featured', 'false').lower() == 'true',
                    }
                    if row.get('compare_at_price'):
                        product_data['compare_at_price'] = row.get('compare_at_price')

                    product, created = Product.objects.update_or_create(
                        sku=sku,
                        defaults=product_data
                    )

                    if created:
                        results["created"] += 1
                    else:
                        results["updated"] += 1

                    # Initialize/Update Inventory
                    stock_qty = row.get('stock_quantity', '').strip()
                    if stock_qty:
                        inventory, _ = Inventory.objects.get_or_create(product=product)
                        inventory.quantity = int(stock_qty)
                        if row.get('low_stock_threshold'):
                            inventory.low_stock_threshold = int(row.get('low_stock_threshold'))
                        inventory.save()

                except Exception as e:
                    results["errors"].append(f"Row {row_idx}: Internal System Fault: {str(e)}")

        return Response(results, status=status.HTTP_201_CREATED if not results["errors"] else status.HTTP_207_MULTI_STATUS)

