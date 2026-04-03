"""
Accounts — URL Configuration
"""

from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

app_name = 'accounts'

urlpatterns = [
    # ─── Authentication ───────────────────────────────────────
    path('login/', views.LoginView.as_view(), name='login'),
    path('register/', views.RegisterView.as_view(), name='register'),
    path('logout/', views.LogoutView.as_view(), name='logout'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('password-reset/', views.PasswordResetRequestView.as_view(), name='password-reset-request'),
    path('password-reset-confirm/', views.PasswordResetConfirmView.as_view(), name='password-reset-confirm'),

    # ─── User Profile ─────────────────────────────────────────
    path('me/', views.MeView.as_view(), name='me'),
    path('me/profile/', views.ProfileView.as_view(), name='profile'),
    path('me/change-password/', views.ChangePasswordView.as_view(), name='change-password'),

    # ─── Addresses ────────────────────────────────────────────
    path('me/addresses/', views.AddressListCreateView.as_view(), name='address-list'),
    path('me/addresses/<uuid:pk>/', views.AddressDetailView.as_view(), name='address-detail'),

    # ─── Admin ────────────────────────────────────────────────
    path('admin/customers/', views.AdminCustomerListView.as_view(), name='admin-customer-list'),
    path('admin/customers/<uuid:pk>/', views.AdminCustomerDetailView.as_view(), name='admin-customer-detail'),
    path('admin/staff/', views.AdminStaffListView.as_view(), name='admin-staff-list'),
    path('admin/staff/create/', views.AdminStaffCreateView.as_view(), name='admin-staff-create'),
    path('admin/staff/<uuid:pk>/', views.AdminStaffUpdateDeleteView.as_view(), name='admin-staff-detail'),
]

