from django.shortcuts import render
from rest_framework import viewsets
from .models import Blog
from .serializers import BlogSerializer

class BlogViewSet(viewsets.ModelViewSet):
    queryset = Blog.objects.all()  # پیش‌فرض برای DRF
    serializer_class = BlogSerializer

    def get_queryset(self):
        queryset = super().get_queryset().order_by('-created_at')
        category_slug = self.kwargs.get('slug')
        if category_slug:
            queryset = queryset.filter(category__slug=category_slug)
        return queryset

