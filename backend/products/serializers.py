from rest_framework import serializers
from django.utils.text import slugify
from .models import Category, Brand, Product, ProductImage


class CategorySerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()
    children = serializers.SerializerMethodField()
    product_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description', 'icon', 'image', 'parent', 'children', 'sort_order', 'is_active', 'product_count']
        extra_kwargs = {'slug': {'required': False}}

    def get_image(self, obj):
        if not obj.image: return None
        request = self.context.get('request')
        if request: return request.build_absolute_uri(obj.image.url)
        return obj.image.url

    def get_children(self, obj):
        if self.context.get('include_children', True):
            return CategorySerializer(
                obj.children.filter(is_active=True),
                many=True,
                context={**self.context, 'include_children': False}
            ).data
        return []

    def get_product_count(self, obj):
        # Use annotated value if available for performance
        return getattr(obj, 'product_count', 0)

    def create(self, validated_data):
        if 'slug' not in validated_data or not validated_data['slug']:
            validated_data['slug'] = slugify(validated_data['name'])
        return super().create(validated_data)

    def update(self, instance, validated_data):
        if 'name' in validated_data and ('slug' not in validated_data or not validated_data['slug']):
            validated_data['slug'] = slugify(validated_data['name'])
        return super().update(instance, validated_data)


class BrandSerializer(serializers.ModelSerializer):
    logo = serializers.SerializerMethodField()

    class Meta:
        model = Brand
        fields = ['id', 'name', 'slug', 'logo', 'website']

    def get_logo(self, obj):
        if not obj.logo: return None
        request = self.context.get('request')
        if request: return request.build_absolute_uri(obj.logo.url)
        return obj.logo.url


class ProductImageSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = ProductImage
        fields = ['id', 'image', 'alt_text', 'is_primary', 'sort_order']

    def get_image(self, obj):
        if not obj.image: return None
        request = self.context.get('request')
        if request: return request.build_absolute_uri(obj.image.url)
        return obj.image.url


class ProductListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for product lists."""
    category_name = serializers.CharField(source='category.name', read_only=True)
    brand_name = serializers.CharField(source='brand.name', read_only=True)
    primary_image = serializers.SerializerMethodField()
    discount_percentage = serializers.ReadOnlyField()
    is_on_sale = serializers.ReadOnlyField()

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'sku', 'category', 'category_name', 'brand_name',
            'price', 'compare_at_price', 'discount_percentage', 'is_on_sale',
            'primary_image', 'average_rating', 'review_count', 'is_featured',
            'status', 'short_description',
        ]

    def get_primary_image(self, obj):
        # Optimization: Use prefetched images from memory instead of filtering the database
        all_images = obj.images.all()
        img = next((i for i in all_images if i.is_primary), None)
        if not img and all_images:
            img = all_images[0]
            
        if img:
            request = self.context.get('request')
            return request.build_absolute_uri(img.image.url) if request else img.image.url
        return None


class ProductDetailSerializer(serializers.ModelSerializer):
    """Full product detail with all images and specs."""
    category = CategorySerializer(read_only=True)
    brand = BrandSerializer(read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)
    discount_percentage = serializers.ReadOnlyField()
    is_on_sale = serializers.ReadOnlyField()

    stock_status = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'sku', 'category', 'brand',
            'description', 'short_description', 'price', 'compare_at_price',
            'discount_percentage', 'is_on_sale', 'specifications',
            'images', 'average_rating', 'review_count', 'view_count',
            'is_featured', 'weight', 'tags', 'status', 'created_at',
            'stock_status',
        ]

    def get_stock_status(self, obj):
        inventory = getattr(obj, 'inventory', None)
        if not inventory:
            return "Contact for availability"
        if not inventory.track_quantity:
            return "In Stock"
        if inventory.available_quantity > 0:
            if inventory.is_low_stock:
                return f"Only {inventory.available_quantity} left"
            return "In Stock"
        return "Out of Stock"


class ProductWriteSerializer(serializers.ModelSerializer):
    """Serializer for create/update (admin/staff only)."""
    primary_image = serializers.ImageField(write_only=True, required=False)

    class Meta:
        model = Product
        fields = [
            'name', 'slug', 'sku', 'category', 'brand',
            'description', 'short_description', 'price', 'compare_at_price',
            'specifications', 'status', 'is_featured', 'weight', 'tags',
            'primary_image',
        ]

    def create(self, validated_data):
        if 'slug' not in validated_data or not validated_data['slug']:
            validated_data['slug'] = slugify(validated_data['name'])
        
        primary_image = validated_data.pop('primary_image', None)
        product = super().create(validated_data)
        
        
        if primary_image:
            ProductImage.objects.create(product=product, image=primary_image, is_primary=True)
        return product

    def update(self, instance, validated_data):
        if 'name' in validated_data and ('slug' not in validated_data or not validated_data['slug']):
            validated_data['slug'] = slugify(validated_data['name'])
            
        primary_image = validated_data.pop('primary_image', None)
        product = super().update(instance, validated_data)
        if primary_image:
            # Replace existing primary image or first image if we want to keep it simple
            ProductImage.objects.filter(product=product, is_primary=True).delete()
            ProductImage.objects.create(product=product, image=primary_image, is_primary=True)
        return product
