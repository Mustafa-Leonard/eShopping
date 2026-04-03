"""
Core — Custom permissions for RBAC
"""

from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAdminUser(BasePermission):
    """Full access for admin role."""
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            request.user.role == 'admin'
        )


class IsSuperUser(IsAdminUser):
    """Alias for administrative authority."""
    pass


class IsStaffUser(BasePermission):
    """Access for admin, manager, and staff roles."""
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            request.user.role in ('admin', 'manager', 'staff')
        )


class IsOwnerOrAdmin(BasePermission):
    """Object-level: owner or admin can modify."""
    def has_object_permission(self, request, view, obj):
        if request.user.role == 'admin':
            return True
        return getattr(obj, 'user', None) == request.user


class IsReadOnlyOrAdmin(BasePermission):
    """Read-only for anyone, write only for admin."""
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated and request.user.role == 'admin')


class IsAuthenticatedAndActive(BasePermission):
    """Authenticated and not banned."""
    message = 'Your account is inactive or banned.'

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            request.user.is_active
        )
