from django.urls import path
from . import views

app_name = 'ai_recommendations'

urlpatterns = [
    path('', views.RecommendationListView.as_view(), name='recommendation-list'),
    path('personalized/', views.PersonalizedRecommendationsView.as_view(), name='personalized-recommendations'),
]
