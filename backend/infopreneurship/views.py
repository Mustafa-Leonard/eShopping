from rest_framework import generics, permissions
from .models import ArticleCategory, Article
from .serializers import ArticleListSerializer, ArticleDetailSerializer, ArticleCategorySerializer

class ArticleCategoryListView(generics.ListAPIView):
    queryset = ArticleCategory.objects.all()
    serializer_class = ArticleCategorySerializer
    permission_classes = [permissions.AllowAny]

class ArticleListView(generics.ListAPIView):
    serializer_class = ArticleListSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        category = self.request.query_params.get('category')
        qs = Article.objects.filter(is_published=True).order_by('-created_at')
        if category:
            qs = qs.filter(category__slug=category)
        return qs

class ArticleDetailView(generics.RetrieveAPIView):
    queryset = Article.objects.filter(is_published=True)
    serializer_class = ArticleDetailSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'slug'
