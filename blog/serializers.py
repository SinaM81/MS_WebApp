from rest_framework import serializers
from .models import Blog

class BlogSerializer(serializers.ModelSerializer):
    category_slug = serializers.ReadOnlyField(source='category.slug')
    category_name = serializers.ReadOnlyField(source='category.name')

    class Meta:
        model = Blog
        fields = '__all__'
