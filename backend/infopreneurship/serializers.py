from rest_framework import serializers
from .models import ArticleCategory, Article
from products.serializers import ProductListSerializer

class ArticleCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ArticleCategory
        fields = ['id', 'name', 'slug', 'description']

class ArticleListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    
    class Meta:
        model = Article
        fields = ['id', 'title', 'slug', 'category_name', 'author', 'featured_image', 'created_at']

class ArticleDetailSerializer(serializers.ModelSerializer):
    category = ArticleCategorySerializer(read_only=True)
    related_products = ProductListSerializer(many=True, read_only=True)

    class Meta:
        model = Article
        fields = ['id', 'title', 'slug', 'category', 'content', 'author', 'featured_image', 'related_products', 'created_at']
