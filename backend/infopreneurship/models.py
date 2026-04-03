import uuid
from django.db import models
from core.models import TimeStampedModel
from products.models import Product

class ArticleCategory(TimeStampedModel):
    name = models.CharField(max_length=150)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)

    def __str__(self):
        return self.name

class Article(TimeStampedModel):
    title = models.CharField(max_length=300)
    slug = models.SlugField(unique=True)
    category = models.ForeignKey(ArticleCategory, on_delete=models.SET_NULL, null=True, related_name='articles')
    content = models.TextField()
    author = models.CharField(max_length=100, default='Admin')
    is_published = models.BooleanField(default=True)
    featured_image = models.ImageField(upload_to='articles/', null=True, blank=True)
    related_products = models.ManyToManyField(Product, blank=True, related_name='related_articles')

    def __str__(self):
        return self.title
