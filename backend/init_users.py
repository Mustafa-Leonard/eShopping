import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'eshopping_backend.settings')
django.setup()

from accounts.models import User, UserProfile

def create_users():
    # Admin
    if not User.objects.filter(email='admin@eshopping.com').exists():
        admin = User.objects.create_superuser(
            email='admin@eshopping.com',
            password='admin1',
            first_name='System',
            last_name='Admin',
            role='admin',
            is_active=True,
            email_verified=True
        )
        UserProfile.objects.get_or_create(user=admin)
        print("Admin user created: admin@eshopping.com / admin1")
    else:
        admin = User.objects.get(email='admin@eshopping.com')
        admin.set_password('admin1')
        admin.role = 'admin'
        admin.is_superuser = True
        admin.is_staff = True
        admin.is_active = True
        admin.email_verified = True
        admin.save()
        print("Admin user updated: admin@eshopping.com / admin1")

    # Hafsa Customer
    if not User.objects.filter(email='hafsa@gmail.com').exists():
        hafsa = User.objects.create_user(
            email='hafsa@gmail.com',
            password='hafsa',
            first_name='Hafsa',
            last_name='Customer',
            role='customer',
            is_active=True,
            email_verified=True
        )
        UserProfile.objects.get_or_create(user=hafsa)
        print("Customer user created: hafsa@gmail.com / hafsa")
    else:
        hafsa = User.objects.get(email='hafsa@gmail.com')
        hafsa.set_password('hafsa')
        hafsa.role = 'customer'
        hafsa.is_active = True
        hafsa.email_verified = True
        hafsa.save()
        print("Customer user updated: hafsa@gmail.com / hafsa")

if __name__ == '__main__':
    create_users()
