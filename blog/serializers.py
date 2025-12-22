# blog/serializers.py
from rest_framework import serializers
from .models import Blog, Category


class CategorySerializer(serializers.ModelSerializer):
    blog_count = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description', 'image', 'image_url', 'blog_count']

    def get_blog_count(self, obj):
        return obj.blogs.filter(status='published').count()

    def get_image_url(self, obj):
        """برگرداندن URL کامل تصویر"""
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return None


class BlogSerializer(serializers.ModelSerializer):
    category_slug = serializers.ReadOnlyField(source='category.slug')
    category_name = serializers.ReadOnlyField(source='category.name')
    cover_image_url = serializers.SerializerMethodField()

    class Meta:
        model = Blog
        fields = [
            'id', 'title', 'content', 'category', 'category_slug', 
            'category_name', 'cover_image', 'cover_image_url', 
            'status', 'created_at', 'updated_at'
        ]

    def get_cover_image_url(self, obj):
        """برگرداندن URL کامل تصویر کاور"""
        if obj.cover_image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.cover_image.url)
            return obj.cover_image.url
        return None
