"""
Core — Custom exception handler for consistent API error responses
"""

import logging
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status

logger = logging.getLogger('eshopping')


def custom_exception_handler(exc, context):
    """
    Returns a standardized error envelope:
    {
        "error": {
            "code": "validation_error",
            "message": "Human-readable message",
            "details": {...}
        }
    }
    """
    response = exception_handler(exc, context)

    if response is not None:
        error_code = _get_error_code(response.status_code)
        message = _extract_message(response.data)

        if response.status_code == 400:
            request = context.get('request')
            path = request.path if request else 'unknown'
            logger.warning(f"Validation Error at {path}: {response.data}")

        response.data = {
            'error': {
                'code': error_code,
                'message': message,
                'details': response.data if isinstance(response.data, dict) else {},
                'status': response.status_code,
            }
        }
    else:
        # Unhandled exception — log and return 500
        logger.exception(f'Unhandled exception: {exc}', exc_info=exc)
        response = Response(
            {
                'error': {
                    'code': 'internal_server_error',
                    'message': 'An unexpected error occurred. Please try again later.',
                    'details': {},
                    'status': 500,
                }
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

    return response


def _get_error_code(status_code: int) -> str:
    codes = {
        400: 'bad_request',
        401: 'unauthorized',
        403: 'forbidden',
        404: 'not_found',
        405: 'method_not_allowed',
        409: 'conflict',
        422: 'unprocessable_entity',
        429: 'rate_limit_exceeded',
        500: 'internal_server_error',
        503: 'service_unavailable',
    }
    return codes.get(status_code, 'api_error')


def _extract_message(data) -> str:
    if isinstance(data, dict):
        if 'detail' in data:
            return str(data['detail'])
        if 'non_field_errors' in data:
            errors = data['non_field_errors']
            return str(errors[0]) if errors else 'Validation failed'
        return 'Validation failed. Check the details field for more information.'
    if isinstance(data, list) and data:
        return str(data[0])
    return 'An error occurred'
