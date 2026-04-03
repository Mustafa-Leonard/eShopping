"""
EShopping Platform — Master URL Configuration
All apps are registered here via DRF routers for clean routing.
"""

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
    SpectacularRedocView,
)

# API version prefix
API_V1 = 'api/v1'

urlpatterns = [
    # ─── Admin ────────────────────────────────────────────────
    path('admin/', admin.site.urls),

    # ─── API Schema & Docs ────────────────────────────────────
    path(f'{API_V1}/schema/', SpectacularAPIView.as_view(), name='schema'),
    path(f'{API_V1}/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path(f'{API_V1}/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),

    # ─── App Routers ──────────────────────────────────────────
    path(f'{API_V1}/auth/', include('accounts.urls')),
    path(f'{API_V1}/products/', include('products.urls')),
    path(f'{API_V1}/inventory/', include('inventory.urls')),
    path(f'{API_V1}/orders/', include('orders.urls')),
    path(f'{API_V1}/payments/', include('payments.urls')),
    path(f'{API_V1}/reviews/', include('reviews.urls')),
    path(f'{API_V1}/recommendations/', include('ai_recommendations.urls')),
    path(f'{API_V1}/core/', include('core.urls')),
    path(f'{API_V1}/wishlist/', include('wishlist.urls')),
    path(f'{API_V1}/infopreneurship/', include('infopreneurship.urls')),
    path(f'{API_V1}/chatbot/', include('chatbot.urls')),
    path(f'{API_V1}/advanced/', include('advanced_features.urls')),
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)

# Admin site customization
admin.site.site_header = 'EShopping Administration'
admin.site.site_title = 'EShopping Admin Portal'
admin.site.index_title = 'Welcome to EShopping Control Panel'
