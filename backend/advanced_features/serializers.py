from rest_framework import serializers
from .models import Deal, SearchAnalytics, ChatAssistantLog, Notification, FraudFlag, SupportMessage

class DealSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_image = serializers.SerializerMethodField(read_only=True)
    product_slug = serializers.CharField(source='product.slug', read_only=True)
    category_name = serializers.CharField(source='product.category.name', read_only=True)
    original_price = serializers.DecimalField(source='product.price', max_digits=10, decimal_places=2, read_only=True)
    discounted_price = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Deal
        fields = ['id', 'name', 'description', 'product', 'product_name', 'product_image', 'product_slug', 'category_name', 'original_price', 'discounted_price', 'discount_percentage', 'ai_generated', 'expires_at', 'is_active', 'created_at']

    def get_product_image(self, obj):
        request = self.context.get('request')
        if obj.product and obj.product.primary_image:
            img_url = obj.product.primary_image.url
            if request:
                return request.build_absolute_uri(img_url)
            return img_url
        return None

    def get_discounted_price(self, obj):
        if obj.product and obj.product.price:
            return round(float(obj.product.price) * (1 - float(obj.discount_percentage) / 100), 2)
        return 0

class SearchAnalyticsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SearchAnalytics
        fields = '__all__'

class ChatAssistantLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatAssistantLog
        fields = '__all__'


class SupportMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = SupportMessage
        fields = '__all__'
        read_only_fields = ['id', 'created_at', 'updated_at']

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = '__all__'
        read_only_fields = ['id', 'created_at', 'updated_at']

class FraudFlagSerializer(serializers.ModelSerializer):
    class Meta:
        model = FraudFlag
        fields = '__all__'
        read_only_fields = ['id', 'created_at', 'updated_at']
