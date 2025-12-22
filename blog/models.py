# blog/models.py
from django.db import models
from django.utils.text import slugify
from ckeditor.fields import RichTextField


class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True, blank=True)
    image = models.ImageField(
        upload_to='category_images/', 
        blank=True, 
        null=True,
        verbose_name='تصویر دسته‌بندی'
    )
    description = models.TextField(blank=True, null=True, verbose_name='توضیحات')  # اختیاری
    
    class Meta:
        verbose_name = "دسته‌بندی"
        verbose_name_plural = "دسته‌بندی‌ها"
        
    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name, allow_unicode=True)  # allow_unicode برای فارسی
        super().save(*args, **kwargs)
    
    def __str__(self):
        return self.name


class Blog(models.Model):
    STATUS_CHOICES = [
        ('draft', 'پیش‌نویس'),
        ('published', 'منتشر شده'),
    ]

    title = models.CharField(max_length=200, verbose_name='عنوان')
    content = RichTextField(verbose_name='محتوا')
    category = models.ForeignKey(
        Category, 
        on_delete=models.CASCADE, 
        related_name="blogs",
        verbose_name='دسته‌بندی'
    )
    cover_image = models.ImageField(
        upload_to='blog_covers/', 
        blank=True, 
        null=True,
        verbose_name='تصویر کاور'
    )
    status = models.CharField(
        max_length=10, 
        choices=STATUS_CHOICES, 
        default='draft',
        verbose_name='وضعیت'
    )
    
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='تاریخ ایجاد')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='تاریخ بروزرسانی')

    class Meta:
        verbose_name = "مقاله"
        verbose_name_plural = "مقالات"
        ordering = ['-created_at']

    def __str__(self):
        return self.title
