from django.urls import path
from . import views

app_name = 'infopreneurship'

urlpatterns = [
    path('categories/', views.ArticleCategoryListView.as_view(), name='article-categories'),
    path('articles/', views.ArticleListView.as_view(), name='article-list'),
    path('articles/<slug:slug>/', views.ArticleDetailView.as_view(), name='article-detail'),
]
