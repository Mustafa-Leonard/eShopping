import django, os
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'eshopping_backend.settings')
django.setup()

from django.test import Client
from django.contrib.auth import get_user_model
from rest_framework.authtoken.models import Token # we use JWT
from products.models import Category
from rest_framework_simplejwt.tokens import RefreshToken
import json

User = get_user_model()
admin_user = User.objects.filter(role='admin').first()
if not admin_user:
    admin_user = User.objects.create_superuser('admin@test.com', 'test', 'testpass')

token = RefreshToken.for_user(admin_user).access_token

client = Client(HTTP_AUTHORIZATION=f'Bearer {token}')

cat = Category.objects.first()

payload = {
    'name': 'Test Client Product',
    'slug': 'test-client-product',
    'sku': 'TCP-01',
    'category': str(cat.id) if cat else '',
    'description': 'Description text',
    'short_description': '',
    'price': '10.99',
    'status': 'active',
    'is_featured': 'false'
}

response = client.post('/api/v1/products/admin/products/', data=payload)
print("STATUS:", response.status_code)
print("BODY:", response.content)
