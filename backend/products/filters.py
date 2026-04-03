"""
Products — Filters
"""

import django_filters
from .models import Product


class ProductFilter(django_filters.FilterSet):
    min_price = django_filters.NumberFilter(field_name='price', lookup_expr='gte')
    max_price = django_filters.NumberFilter(field_name='price', lookup_expr='lte')
    category = django_filters.CharFilter(field_name='category__slug', lookup_expr='exact')
    brand = django_filters.CharFilter(field_name='brand__slug', lookup_expr='exact')
    on_sale = django_filters.BooleanFilter(method='filter_on_sale')
    featured = django_filters.BooleanFilter(field_name='is_featured')
    min_rating = django_filters.NumberFilter(field_name='average_rating', lookup_expr='gte')

    class Meta:
        model = Product
        fields = ['category', 'brand', 'min_price', 'max_price', 'on_sale', 'featured', 'min_rating']

    def filter_on_sale(self, queryset, name, value):
        if value:
            return queryset.filter(compare_at_price__isnull=False).exclude(compare_at_price__lte=0)
        return queryset
