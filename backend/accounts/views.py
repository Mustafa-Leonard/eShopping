"""
Accounts — Views
"""

import logging
from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from rest_framework_simplejwt.tokens import RefreshToken
from drf_spectacular.utils import extend_schema, OpenApiResponse
from .models import User, Address
from .serializers import (
    CustomTokenObtainPairSerializer,
    UserRegistrationSerializer,
    UserSerializer,
    UserProfileSerializer,
    AddressSerializer,
    ChangePasswordSerializer,
    PasswordResetRequestSerializer,
    PasswordResetConfirmSerializer,
    AdminUserSerializer,
    AdminStaffCreateSerializer,
)

logger = logging.getLogger('eshopping')


class LoginView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_401_UNAUTHORIZED)
            
        # Log last login IP safely
        try:
            # TokenObtainPairSerializer sets self.user during validation
            user = getattr(serializer, 'user', None)
            if user:
                ip = request.META.get('HTTP_X_FORWARDED_FOR', request.META.get('REMOTE_ADDR', ''))
                if ',' in ip:
                    ip = ip.split(',')[0].strip()
                user.last_login_ip = ip
                user.save(update_fields=['last_login_ip'])
        except Exception as e:
            logger.warning(f"Failed to log login IP: {e}")

        return Response(serializer.validated_data, status=status.HTTP_200_OK)


class RegisterView(generics.CreateAPIView):
    serializer_class = UserRegistrationSerializer
    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'message': 'Account created successfully.',
            'user': UserSerializer(user, context={'request': request}).data,
            'tokens': {
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            }
        }, status=status.HTTP_201_CREATED)


class LogoutView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get('refresh')
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response({'message': 'Logged out successfully.'})
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


class MeView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user.profile


class ChangePasswordView(generics.GenericAPIView):
    serializer_class = ChangePasswordSerializer
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = request.user
        if not user.check_password(serializer.validated_data['old_password']):
            return Response(
                {'error': {'code': 'wrong_password', 'message': 'Current password is incorrect.'}},
                status=status.HTTP_400_BAD_REQUEST
            )
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        logger.info(f'Password changed for user {user.email}')
        return Response({'message': 'Password updated successfully.'})


class PasswordResetRequestView(generics.GenericAPIView):
    serializer_class = PasswordResetRequestSerializer
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email']
        try:
            user = User.objects.get(email=email)
            # Create a token (Simplified reset mechanism)
            import secrets
            token_val = secrets.token_urlsafe(32)
            from .models import PasswordResetToken
            PasswordResetToken.objects.filter(user=user).delete()
            PasswordResetToken.objects.create(user=user, token=token_val)
            
            # In a real app, send email here. For now, we'll return it in response 
            # for the frontend to use in the mock flow.
            logger.info(f"Password reset requested for {email}")
            return Response({
                "message": "If an account exists, a reset link has been generated.",
                "reset_token": token_val # RETURNED FOR DEVELOPMENT/DEMO
            }, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({"message": "If an account exists, a reset link has been generated."}, status=status.HTTP_200_OK)


class PasswordResetConfirmView(generics.GenericAPIView):
    serializer_class = PasswordResetConfirmSerializer
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        token_val = serializer.validated_data['token']
        new_password = serializer.validated_data['new_password']
        
        from .models import PasswordResetToken
        try:
            reset_token = PasswordResetToken.objects.get(token=token_val)
            if not reset_token.is_valid():
                return Response({"error": "Reset link expired or invalid."}, status=status.HTTP_400_BAD_REQUEST)
            
            user = reset_token.user
            user.set_password(new_password)
            user.save()
            reset_token.delete()
            logger.info(f"Password reset successfully for {user.email}")
            return Response({"message": "Password reset successfully. You can now log in."}, status=status.HTTP_200_OK)
        except PasswordResetToken.DoesNotExist:
            return Response({"error": "Invalid reset token."}, status=status.HTTP_400_BAD_REQUEST)


class AddressListCreateView(generics.ListCreateAPIView):
    serializer_class = AddressSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Address.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class AddressDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = AddressSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Address.objects.filter(user=self.request.user)


class AdminCustomerListView(generics.ListAPIView):
    """Admin: list all customers with order counts."""
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_permissions(self):
        from core.permissions import IsStaffUser
        return [IsStaffUser()]

    def get_queryset(self):
        from django.db.models import Count
        return User.objects.filter(role='customer').annotate(
            order_count=Count('orders')
        ).order_by('-created_at')


class AdminCustomerDetailView(generics.RetrieveAPIView):
    """Admin: get customer details including order history."""
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_permissions(self):
        from core.permissions import IsStaffUser
        return [IsStaffUser()]

    def get_queryset(self):
        return User.objects.filter(role='customer')

    def retrieve(self, request, *args, **kwargs):
        user = self.get_object()
        user_data = UserSerializer(user, context={'request': request}).data
        # Include order history
        from orders.models import Order
        from orders.serializers import OrderSerializer
        orders = Order.objects.filter(user=user).prefetch_related('items')[:10]
        user_data['orders'] = OrderSerializer(orders, many=True).data
        return Response(user_data)


# ─── STAFF MANAGEMENT ──────────────────────────────────────────
class AdminStaffListView(generics.ListAPIView):
    """Admin: list all staff members."""
    serializer_class = AdminUserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_permissions(self):
        from core.permissions import IsSuperUser
        return [IsSuperUser()]

    def get_queryset(self):
        return User.objects.exclude(role='customer').order_by('-created_at')


class AdminStaffCreateView(generics.CreateAPIView):
    """Admin: create a new staff member."""
    serializer_class = AdminStaffCreateSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_permissions(self):
        from core.permissions import IsSuperUser
        return [IsSuperUser()]

    def perform_create(self, serializer):
        user = serializer.save()
        # Set is_staff for any non-customer role
        if user.role != 'customer':
            user.is_staff = True
            user.save(update_fields=['is_staff'])


class AdminStaffUpdateDeleteView(generics.RetrieveUpdateDestroyAPIView):
    """Admin: update or delete a staff member."""
    serializer_class = AdminUserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_permissions(self):
        from core.permissions import IsSuperUser
        return [IsSuperUser()]

    def get_queryset(self):
        return User.objects.exclude(role='customer')

