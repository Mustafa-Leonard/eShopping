from rest_framework import generics, permissions
from rest_framework.response import Response
from django.utils import timezone
from .models import Deal, SearchAnalytics, ChatAssistantLog, SupportMessage, Notification, FraudFlag
from .serializers import (
    DealSerializer, SearchAnalyticsSerializer, ChatAssistantLogSerializer,
    SupportMessageSerializer, NotificationSerializer, FraudFlagSerializer
)

class NotificationListView(generics.ListAPIView):
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user).order_by('-created_at')

class NotificationUpdateView(generics.UpdateAPIView):
    queryset = Notification.objects.all()
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)

class AdminNotificationListView(generics.ListAPIView):
    queryset = Notification.objects.all().order_by('-created_at')
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAdminUser]

class AdminFraudFlagListView(generics.ListAPIView):
    queryset = FraudFlag.objects.all().order_by('-created_at')
    serializer_class = FraudFlagSerializer
    permission_classes = [permissions.IsAdminUser]

class AdminFraudFlagDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = FraudFlag.objects.all()
    serializer_class = FraudFlagSerializer
    permission_classes = [permissions.IsAdminUser]

class SupportMessageCreateView(generics.CreateAPIView):
    queryset = SupportMessage.objects.all()
    serializer_class = SupportMessageSerializer
    permission_classes = [permissions.AllowAny]

    def perform_create(self, serializer):
        message = serializer.save(user=self.request.user if self.request.user.is_authenticated else None)
        
        # Create notifications for all admins/staff
        from accounts.models import User
        admins = User.objects.filter(role__in=['admin', 'staff'])
        for admin in admins:
            Notification.objects.create(
                user=admin,
                title="New Support Message",
                message=f"A new message from {message.name} regarding '{message.subject}' has been received.",
                type='SUPPORT_MESSAGE'
            )

class SupportMessageAdminListView(generics.ListAPIView):
    queryset = SupportMessage.objects.all().order_by('-created_at')
    serializer_class = SupportMessageSerializer
    permission_classes = [permissions.IsAdminUser]

class SupportMessageAdminDetailView(generics.RetrieveUpdateAPIView):
    queryset = SupportMessage.objects.all()
    serializer_class = SupportMessageSerializer
    permission_classes = [permissions.IsAdminUser]


class ActiveDealsListView(generics.ListAPIView):
    serializer_class = DealSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        # Return all active admin-added deals that haven't expired
        return Deal.objects.select_related('product', 'product__category').filter(
            is_active=True,
            ai_generated=False,
            expires_at__gt=timezone.now()
        ).order_by('-discount_percentage')

class AdminDealsListView(generics.ListCreateAPIView):
    # Only for admin interface
    queryset = Deal.objects.all().order_by('-created_at')
    serializer_class = DealSerializer
    permission_classes = [permissions.IsAdminUser]

class AdminDealDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Deal.objects.all()
    serializer_class = DealSerializer
    permission_classes = [permissions.IsAdminUser]

class AdminAnalyticsListView(generics.ListAPIView):
    queryset = SearchAnalytics.objects.all().order_by('-created_at')
    serializer_class = SearchAnalyticsSerializer
    permission_classes = [permissions.IsAdminUser]

class AISearchView(generics.GenericAPIView):
    permission_classes = [permissions.AllowAny]

    def _get_ai_insight(self, query, results):
        from decouple import config
        import urllib.request
        import urllib.parse
        import json
        
        product_list = [p.name for p in results[:3]]
        
        prompt = (
            f"User is searching for: '{query}'. "
            f"We found these products in our database: {', '.join(product_list)}. "
            "Write a 2-sentence professional insight explaining why these match the user's intent. "
            "Sound like a helpful and intelligent shopping assistant."
        )

        # Try API first if available
        api_key = config('OPENAI_API_KEY', default=None)
        if api_key:
            try:
                from openai import OpenAI
                client = OpenAI(api_key=api_key)
                resp = client.chat.completions.create(
                    model="gpt-4o-mini",
                    messages=[{"role": "user", "content": prompt}],
                    max_tokens=150
                )
                return resp.choices[0].message.content
            except: pass

        # Fallback to Pollinations
        try:
            encoded_prompt = urllib.parse.quote(prompt)
            url = f"https://text.pollinations.ai/{encoded_prompt}"
            req = urllib.request.Request(url, headers={'User-Agent': 'EShopping_Bot/1.0'})
            with urllib.request.urlopen(req, timeout=5) as response:
                return response.read().decode('utf-8')
        except:
            return "Based on your search, we have identified these top matches that align with your requirements."

    def get(self, request):
        import time
        import random
        query = request.query_params.get('q', '').strip()
        if not query:
            return Response({"results": [], "ai_insight": "Please enter a search term to begin."})

        # Processing simulation
        time.sleep(random.uniform(2.0, 4.5))
        
        # Log to Search Analytics
        user = request.user if request.user.is_authenticated else None
        log = SearchAnalytics.objects.create(user=user, raw_query=query, ai_extracted_intent="Analyzing...")

        from products.models import Product
        from products.serializers import ProductListSerializer
        from django.db.models import Q

        keywords = query.split()
        db_query = Q()
        for kw in keywords:
            if len(kw) > 2:
                db_query |= Q(name__icontains=kw) | Q(description__icontains=kw) | Q(category__name__icontains=kw) | Q(brand__name__icontains=kw)
        
        results = Product.objects.filter(db_query).distinct()[:6]
        
        # AI Insight
        ai_insight = self._get_ai_insight(query, results) if results.exists() else "No matching products found. Try using broader search keywords."

        # Update log
        log.results_count = results.count()
        if results.exists():
            log.click_through_product = results.first()
            log.ai_extracted_intent = ai_insight[:200]
        else:
            log.ai_extracted_intent = "No relevant intent found"
        log.save()

        serialized_results = ProductListSerializer(results, many=True, context={'request': request}).data
        
        return Response({
            "results": serialized_results,
            "ai_insight": ai_insight
        })
