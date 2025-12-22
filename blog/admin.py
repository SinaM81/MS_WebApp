# blog/admin.py
from django.contrib import admin
from django.utils.html import format_html
from .models import Blog, Category


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'image_preview', 'blog_count']
    list_filter = ['name']
    search_fields = ['name', 'slug']
    prepopulated_fields = {'slug': ('name',)}  # اتوماتیک slug بسازه
    readonly_fields = ['image_preview_large']
    
    fieldsets = (
        ('اطلاعات اصلی', {
            'fields': ('name', 'slug', 'description')
        }),
        ('تصویر', {
            'fields': ('image', 'image_preview_large')
        }),
    )
    
    def image_preview(self, obj):
        """پیش‌نمایش کوچک در لیست"""
        if obj.image:
            return format_html(
                '<img src="{}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;"/>',
                obj.image.url
            )
        return "❌ بدون تصویر"
    image_preview.short_description = 'پیش‌نمایش'
    
    def image_preview_large(self, obj):
        """پیش‌نمایش بزرگ در صفحه ویرایش"""
        if obj.image:
            return format_html(
                '<img src="{}" style="max-width: 300px; max-height: 200px; object-fit: cover; border-radius: 10px;"/>',
                obj.image.url
            )
        return "تصویری انتخاب نشده"
    image_preview_large.short_description = 'پیش‌نمایش تصویر'
    
    def blog_count(self, obj):
        """تعداد مقالات این دسته"""
        count = obj.blogs.filter(status='published').count()
        return format_html(
            '<span style="background: #4CAF50; color: white; padding: 3px 10px; border-radius: 10px;">{}</span>',
            count
        )
    blog_count.short_description = 'تعداد مقالات'


@admin.register(Blog)
class BlogAdmin(admin.ModelAdmin):
    list_display = ['title', 'category', 'status', 'cover_preview', 'created_at']
    list_filter = ['status', 'category', 'created_at']
    search_fields = ['title', 'content']
    list_editable = ['status']  # امکان تغییر سریع وضعیت
    date_hierarchy = 'created_at'
    readonly_fields = ['cover_preview_large', 'created_at', 'updated_at']
    
    fieldsets = (
        ('اطلاعات اصلی', {
            'fields': ('title', 'category', 'status')
        }),
        ('محتوا', {
            'fields': ('content',),
            'classes': ('wide',)
        }),
        ('تصویر', {
            'fields': ('cover_image', 'cover_preview_large')
        }),
        ('اطلاعات زمانی', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)  # بسته باشه
        }),
    )
    
    def cover_preview(self, obj):
        """پیش‌نمایش کوچک در لیست"""
        if obj.cover_image:
            return format_html(
                '<img src="{}" style="width: 60px; height: 40px; object-fit: cover; border-radius: 5px;"/>',
                obj.cover_image.url
            )
        return "❌"
    cover_preview.short_description = 'کاور'
    
    def cover_preview_large(self, obj):
        """پیش‌نمایش بزرگ در صفحه ویرایش"""
        if obj.cover_image:
            return format_html(
                '<img src="{}" style="max-width: 400px; max-height: 250px; object-fit: cover; border-radius: 10px;"/>',
                obj.cover_image.url
            )
        return "تصویری انتخاب نشده"
    cover_preview_large.short_description = 'پیش‌نمایش کاور'
