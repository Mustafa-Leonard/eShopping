import os
import django
import json

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'eshopping_backend.settings')
django.setup()

from django.test import Client

def test_login(email, password):
    client = Client()
    print(f"Testing login for: {email}")
    try:
        response = client.post('/api/v1/auth/login/', 
                               data=json.dumps({'email': email, 'password': password}),
                               content_type='application/json')
        print(f"Status Code: {response.status_code}")
        if response.status_code == 200:
            print(f"Login successful!")
            data = response.json()
            print(f"User Role: {data['user']['role']}")
        else:
            print(f"Login failed: {response.content.decode()[:500]}")
    except Exception as e:
        print(f"Error during login: {e}")

if __name__ == '__main__':
    test_login('admin@eshopping.com', 'admin1')
    print("-" * 20)
    test_login('hafsa@gmail.com', 'hafsa')
