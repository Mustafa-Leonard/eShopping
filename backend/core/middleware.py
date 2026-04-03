"""
Core — Custom middleware
"""

import logging
import time
from django.utils.deprecation import MiddlewareMixin

logger = logging.getLogger('eshopping')


class RequestLoggingMiddleware(MiddlewareMixin):
    """Logs every incoming request with method, path, status, and duration."""

    def process_request(self, request):
        request._start_time = time.time()

    def process_response(self, request, response):
        duration = time.time() - getattr(request, '_start_time', time.time())
        user = getattr(request, 'user', None)
        user_str = str(user) if user and user.is_authenticated else 'anonymous'

        logger.info(
            f'{request.method} {request.path} -> {response.status_code} '
            f'({duration * 1000:.1f}ms) user={user_str}'
        )
        # Add server-timing header for debugging
        response['X-Response-Time'] = f'{duration * 1000:.1f}ms'
        return response


class AuditLogMiddleware(MiddlewareMixin):
    """
    Records audit events for sensitive write operations.
    Only logs POST/PUT/PATCH/DELETE to /api/ endpoints.
    """

    SENSITIVE_METHODS = {'POST', 'PUT', 'PATCH', 'DELETE'}
    SKIP_PATHS = {'/api/v1/auth/token/', '/api/v1/auth/token/refresh/'}

    def process_response(self, request, response):
        if (
            request.method in self.SENSITIVE_METHODS
            and request.path.startswith('/api/')
            and request.path not in self.SKIP_PATHS
            and response.status_code < 500
        ):
            self._log_audit(request, response)
        return response

    def _log_audit(self, request, response):
        from core.models import AuditLog
        try:
            user = request.user if request.user.is_authenticated else None
            AuditLog.objects.create(
                user=user,
                action=f'{request.method} {request.path}',
                resource_type=self._extract_resource_type(request.path),
                resource_id=self._extract_resource_id(request.path),
                ip_address=self._get_client_ip(request),
                user_agent=request.META.get('HTTP_USER_AGENT', '')[:500],
                success=response.status_code < 400,
            )
        except Exception as e:
            logger.warning(f'Audit log failed: {e}')

    @staticmethod
    def _extract_resource_type(path: str) -> str:
        parts = [p for p in path.split('/') if p]
        return parts[2] if len(parts) > 2 else 'unknown'

    @staticmethod
    def _extract_resource_id(path: str) -> str:
        parts = [p for p in path.split('/') if p]
        return parts[3] if len(parts) > 3 else ''

    @staticmethod
    def _get_client_ip(request) -> str:
        x_forwarded = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded:
            return x_forwarded.split(',')[0].strip()
        return request.META.get('REMOTE_ADDR', '')
