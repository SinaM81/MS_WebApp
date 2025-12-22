# blog/views.py
from django.shortcuts import render
from rest_framework import viewsets
from rest_framework.permissions import AllowAny
from .models import Blog, Category
from .serializers import BlogSerializer, CategorySerializer


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """لیست دسته‌بندی‌ها"""
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]
    authentication_classes = []  # ✅ این خط مهمه! JWT چک نمیشه

    def get_queryset(self):
        return Category.objects.filter(
            blogs__status='published'
        ).distinct()


class BlogViewSet(viewsets.ReadOnlyModelViewSet):
    """لیست و جزئیات بلاگ‌ها"""
    serializer_class = BlogSerializer
    permission_classes = [AllowAny]
    authentication_classes = []  # ✅ این خط مهمه! JWT چک نمیشه

    def get_queryset(self):
        queryset = Blog.objects.filter(status='published').order_by('-created_at')
        category_slug = self.request.query_params.get('category')
        if category_slug:
            queryset = queryset.filter(category__slug=category_slug)
        return queryset
