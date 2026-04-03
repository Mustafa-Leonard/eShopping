import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'eshopping_backend.settings')
django.setup()

from accounts.models import User

def verify_user(email, password):
    try:
        user = User.objects.get(email=email)
        is_correct = user.check_password(password)
        print(f"User {email}: Found. Password correct: {is_correct}. Role: {user.role}")
        return is_correct
    except User.DoesNotExist:
        print(f"User {email}: Not found.")
        return False

if __name__ == '__main__':
    print("Verifying Admin credentials...")
    verify_user('admin@eshopping.com', 'admin1')
    print("-" * 20)
    print("Verifying Customer credentials...")
    verify_user('hafsa@gmail.com', 'hafsa')
