"""
Core — Health check, system status, and admin analytics views
"""

from django.conf import settings
from django.db import connection
from django.db.models import Sum, Count
from django.utils import timezone
from datetime import timedelta
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from core.permissions import IsStaffUser
from .models import AuditLog
from .serializers import AuditLogSerializer
from rest_framework import generics


@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    return Response({'status': 'ok', 'service': 'eshopping-api'})


@api_view(['GET'])
@permission_classes([AllowAny])
def system_status(request):
    checks = {}
    try:
        with connection.cursor() as cursor:
            cursor.execute('SELECT 1')
        checks['database'] = 'ok'
    except Exception as e:
        checks['database'] = f'error: {e}'
    return Response({'status': 'healthy', 'checks': checks, 'version': '1.0.0'})


@api_view(['GET'])
@permission_classes([IsStaffUser])
def dashboard_stats(request):
    """Admin dashboard KPIs."""
    from orders.models import Order
    from accounts.models import User
    from products.models import Product

    now = timezone.now()
    this_month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    last_month_start = (this_month_start - timedelta(days=1)).replace(day=1)

    # Revenue
    total_revenue = Order.objects.filter(
        status__in=['delivered', 'shipped', 'processing', 'confirmed']
    ).aggregate(total=Sum('total_amount'))['total'] or 0

    this_month_revenue = Order.objects.filter(
        created_at__gte=this_month_start,
        status__in=['delivered', 'shipped', 'processing', 'confirmed']
    ).aggregate(total=Sum('total_amount'))['total'] or 0

    last_month_revenue = Order.objects.filter(
        created_at__gte=last_month_start, created_at__lt=this_month_start,
        status__in=['delivered', 'shipped', 'processing', 'confirmed']
    ).aggregate(total=Sum('total_amount'))['total'] or 1

    # Orders
    active_orders = Order.objects.filter(
        status__in=['pending', 'confirmed', 'processing', 'shipped']
    ).count()

    this_month_orders = Order.objects.filter(created_at__gte=this_month_start).count()
    last_month_orders = Order.objects.filter(
        created_at__gte=last_month_start, created_at__lt=this_month_start
    ).count() or 1

    # Customers
    new_customers = User.objects.filter(
        role='customer', created_at__gte=this_month_start
    ).count()
    last_month_customers = User.objects.filter(
        role='customer', created_at__gte=last_month_start, created_at__lt=this_month_start
    ).count() or 1

    total_customers = User.objects.filter(role='customer').count()
    total_products = Product.objects.filter(status='active').count()

    # Conversion rate (orders / total customers * 100)
    conversion_rate = round((this_month_orders / max(total_customers, 1)) * 100, 1)
    last_conversion = round((last_month_orders / max(total_customers, 1)) * 100, 1)

    def trend(current, previous):
        if previous == 0:
            return '+100%'
        diff = ((current - previous) / previous) * 100
        sign = '+' if diff >= 0 else ''
        return f'{sign}{round(diff, 1)}%'

    return Response({
        'total_revenue': float(total_revenue),
        'this_month_revenue': float(this_month_revenue),
        'revenue_trend': trend(float(this_month_revenue), float(last_month_revenue)),
        'active_orders': active_orders,
        'orders_trend': trend(this_month_orders, last_month_orders),
        'new_customers': new_customers,
        'customers_trend': trend(new_customers, last_month_customers),
        'conversion_rate': conversion_rate,
        'conversion_trend': trend(conversion_rate, last_conversion),
        'total_products': total_products,
        'total_customers': total_customers,
    })


@api_view(['GET'])
@permission_classes([IsStaffUser])
def analytics_data(request):
    """Revenue by day for the last 30 days."""
    from orders.models import Order
    from django.db.models.functions import TruncDate

    days = int(request.query_params.get('days', 30))
    since = timezone.now() - timedelta(days=days)

    daily = (Order.objects
             .filter(created_at__gte=since, status__in=['delivered', 'shipped', 'processing', 'confirmed'])
             .annotate(date=TruncDate('created_at'))
             .values('date')
             .annotate(revenue=Sum('total_amount'), orders=Count('id'))
             .order_by('date'))

    return Response({
        'daily': [{'date': str(d['date']), 'revenue': float(d['revenue'] or 0), 'orders': d['orders']} for d in daily]
    })


@api_view(['GET', 'POST'])
@permission_classes([IsStaffUser])
def platform_settings_view(request):
    """Get or save platform settings (stored in a JSON file for simplicity)."""
    import json, os
    settings_path = settings.BASE_DIR / 'platform_settings.json'

    defaults = {
        'store_name': 'EShopping Global',
        'support_email': 'support@eshopping.com',
        'currency': 'KES',
        'two_fa': True,
    }

    if request.method == 'GET':
        if settings_path.exists():
            with open(settings_path) as f:
                data = json.load(f)
        else:
            data = defaults
        return Response(data)

    if request.method == 'POST':
        data = request.data
        with open(settings_path, 'w') as f:
            json.dump(data, f)
        return Response({'message': 'Settings saved.', 'data': data})


@api_view(['POST'])
@permission_classes([AllowAny])
def subscribe_newsletter(request):
    """Add an email to the newsletter list."""
    from .models import NewsletterSubscription
    email = request.data.get('email')
    if not email:
        return Response({'error': 'Email is required.'}, status=status.HTTP_400_BAD_REQUEST)
    
    obj, created = NewsletterSubscription.objects.get_or_create(email=email)
    if not obj.is_active:
        obj.is_active = True
        obj.save()
        
    return Response({'message': 'Subscribed successfully!'}, status=status.HTTP_201_CREATED)


class AuditLogListView(generics.ListAPIView):
    """Admin: list system audit logs."""
    queryset = AuditLog.objects.all().select_related('user')
    serializer_class = AuditLogSerializer
    permission_classes = [IsStaffUser]

