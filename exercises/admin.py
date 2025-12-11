# exercises/admin.py
from django.contrib import admin
from django.utils.html import format_html
from django.db.models import Count
from .models import (
    Exercise, 
    ExerciseCategory, 
    MuscleGroup,
    UserExerciseLog,
    ExerciseImage,
    ExerciseProgram,
    ProgramExercise
)

@admin.register(ExerciseCategory)
class ExerciseCategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'type_code', 'icon', 'color_preview', 'order', 'is_active', 'exercise_count']
    list_filter = ['type_code', 'is_active', 'created_at']
    search_fields = ['name', 'description']
    list_editable = ['order', 'is_active']
    ordering = ['order', 'name']
    
    def color_preview(self, obj):
        return format_html(
            '<div style="width: 30px; height: 30px; background-color: {}; border-radius: 5px;"></div>',
            obj.color
        )
    color_preview.short_description = 'رنگ'
    
    def exercise_count(self, obj):
        count = obj.exercises.count()
        return format_html('<b>{}</b> ورزش', count)
    exercise_count.short_description = 'تعداد ورزش‌ها'

@admin.register(MuscleGroup)
class MuscleGroupAdmin(admin.ModelAdmin):
    list_display = ['name', 'name_en', 'exercise_count']
    search_fields = ['name', 'name_en', 'description']
    ordering = ['name']
    
    def exercise_count(self, obj):
        count = obj.exercises.count()
        return format_html('<b>{}</b> ورزش', count)
    exercise_count.short_description = 'تعداد ورزش‌ها'

class ExerciseImageInline(admin.TabularInline):
    model = ExerciseImage
    extra = 1
    fields = ['image', 'caption', 'step_number', 'order']
    ordering = ['order', 'step_number']

@admin.register(Exercise)
class ExerciseAdmin(admin.ModelAdmin):
    list_display = [
        'title', 
        'category', 
        'difficulty_display',
        'duration_display',
        'is_featured',
        'is_active',
        'order'
    ]
    
    list_filter = [
        'category',
        'difficulty',
        'is_featured',
        'is_active',
        'muscle_groups',
        'created_at'
    ]
    
    search_fields = [
        'title',
        'description',
        'benefits',
        'category__name'
    ]
    
    filter_horizontal = ['muscle_groups']
    
    list_editable = ['is_featured', 'is_active', 'order']
    
    readonly_fields = ['created_at', 'updated_at', 'main_image_preview', 'estimated_duration_display']
    
    inlines = [ExerciseImageInline]
    
    fieldsets = (
        ('اطلاعات اصلی', {
            'fields': (
                'title',
                'category',
                'difficulty',
                'description',
                'benefits'
            )
        }),
        ('دستورالعمل و احتیاط‌ها', {
            'fields': (
                'instructions',
                'precautions',
                'modifications'
            )
        }),
        ('پارامترهای تمرین', {
            'fields': (
                ('duration_seconds', 'estimated_duration_display'),
                ('repetitions', 'sets'),
                'rest_seconds',
                'calories_burned'
            )
        }),
        ('عضلات و تجهیزات', {
            'fields': (
                'muscle_groups',
                'equipment'
            )
        }),
        ('تصویر', {
            'fields': (
                'main_image',
                'main_image_preview'
            ),
            'classes': ('collapse',)
        }),
        ('ویدیو آموزشی', {  # بخش جدید
            'fields': (
                'video_embed_code',
            )
        }),
        ('تنظیمات نمایش', {
            'fields': (
                ('is_featured', 'is_active'),
                'order'
            )
        }),
        ('اطلاعات سیستم', {
            'fields': (
                'created_by',
                'created_at',
                'updated_at'
            ),
            'classes': ('collapse',)
        })
    )
    
    def save_model(self, request, obj, form, change):
        if not change:  # اگر رکورد جدید است
            obj.created_by = request.user
        super().save_model(request, obj, form, change)
    
    def difficulty_display(self, obj):
        colors = {
            'beginner': '#4CAF50',
            'intermediate': '#FF9800', 
            'advanced': '#F44336'
        }
        color = colors.get(obj.difficulty, '#757575')
        return format_html(
            '<span style="color: {}; font-weight: bold;">● {}</span>',
            color, obj.get_difficulty_display()
        )
    difficulty_display.short_description = 'سطح دشواری'
    difficulty_display.admin_order_field = 'difficulty'
    
    def duration_display(self, obj):
        if obj.duration_seconds:
            minutes = obj.duration_seconds // 60
            seconds = obj.duration_seconds % 60
            if minutes > 0:
                return f'{minutes} دقیقه و {seconds} ثانیه'
            return f'{seconds} ثانیه'
        return '-'
    duration_display.short_description = 'مدت زمان'
    
    def estimated_duration_display(self, obj):
        duration = obj.estimated_duration
        if duration:
            minutes = duration // 60
            seconds = duration % 60
            if minutes > 0:
                return f'حدود {minutes} دقیقه'
            return f'حدود {seconds} ثانیه'
        return 'نامشخص'
    estimated_duration_display.short_description = 'زمان تخمینی'
    
    def main_image_preview(self, obj):
        if obj.main_image:
            return format_html(
                '<img src="{}" style="max-width: 300px; max-height: 300px; border-radius: 8px;" />',
                obj.main_image.url
            )
        return 'بدون تصویر'
    main_image_preview.short_description = 'پیش‌نمایش تصویر'

@admin.register(ExerciseProgram)
class ExerciseProgramAdmin(admin.ModelAdmin):
    list_display = [
        'title',
        'goal_display',
        'difficulty_display',
        'duration_weeks',
        'sessions_per_week',
        'total_exercises',
        'is_featured',
        'is_active'
    ]
    
    list_filter = [
        'goal',
        'difficulty',
        'is_featured',
        'is_active',
        'duration_weeks',
        'created_at'
    ]
    
    search_fields = ['title', 'description']
    
    list_editable = ['is_featured', 'is_active']
    
    readonly_fields = ['total_exercises', 'estimated_session_duration', 'created_at', 'updated_at']
    
    fieldsets = (
        ('اطلاعات برنامه', {
            'fields': (
                'title',
                'description',
                'goal',
                'difficulty'
            )
        }),
        ('زمان‌بندی', {
            'fields': (
                'duration_weeks',
                'sessions_per_week',
                'estimated_session_duration'
            )
        }),
        ('تنظیمات', {
            'fields': (
                ('is_featured', 'is_active'),
                'total_exercises'
            )
        }),
        ('اطلاعات سیستم', {
            'fields': (
                'created_by',
                'created_at',
                'updated_at'
            ),
            'classes': ('collapse',)
        })
    )
    
    def save_model(self, request, obj, form, change):
        if not change:
            obj.created_by = request.user
        super().save_model(request, obj, form, change)
    
    def goal_display(self, obj):
        return obj.get_goal_display()
    goal_display.short_description = 'هدف'
    
    def difficulty_display(self, obj):
        colors = {
            'beginner': '#4CAF50',
            'intermediate': '#FF9800',
            'advanced': '#F44336'
        }
        color = colors.get(obj.difficulty, '#757575')
        return format_html(
            '<span style="color: {};">● {}</span>',
            color, obj.get_difficulty_display()
        )
    difficulty_display.short_description = 'سطح'

class ProgramExerciseInline(admin.TabularInline):
    model = ProgramExercise
    extra = 1
    fields = ['exercise', 'week_number', 'day_of_week', 'order', 'custom_sets', 'custom_reps']
    ordering = ['week_number', 'day_of_week', 'order']

@admin.register(UserExerciseLog)
class UserExerciseLogAdmin(admin.ModelAdmin):
    list_display = [
        'user',
        'exercise',
        'performed_at_display',
        'completion_status_display',
        'duration_display',
        'sets_completed',
        'reps_completed',
        'intensity_display'
    ]
    
    list_filter = [
        'completion_status',
        'performed_at',
        'exercise__category',
        'exercise__difficulty',
        'intensity_score'
    ]
    
    search_fields = [
        'user__username',
        'user__email',
        'user__first_name',
        'user__last_name',
        'exercise__title',
        'notes'
    ]
    
    date_hierarchy = 'performed_at'
    
    readonly_fields = ['created_at', 'total_volume']
    
    fieldsets = (
        ('اطلاعات اصلی', {
            'fields': (
                'user',
                'exercise',
                'program',
                'performed_at'
            )
        }),
        ('جزئیات انجام', {
            'fields': (
                'duration_seconds',
                ('sets_completed', 'reps_completed', 'total_volume'),
                'intensity_score',
                'completion_status'
            )
        }),
        ('یادداشت', {
            'fields': ('notes',),
            'classes': ('collapse',)
        }),
        ('اطلاعات سیستم', {
            'fields': ('created_at',),
            'classes': ('collapse',)
        })
    )
    
    def performed_at_display(self, obj):
        from django.utils import timezone
        import jdatetime
        
        # تبدیل به تاریخ شمسی
        jdate = jdatetime.datetime.fromgregorian(datetime=obj.performed_at)
        return jdate.strftime('%Y/%m/%d - %H:%M')
    performed_at_display.short_description = 'تاریخ انجام'
    performed_at_display.admin_order_field = 'performed_at'
    
    def completion_status_display(self, obj):
        colors = {
            'completed': '#4CAF50',
            'partial': '#FF9800',
            'skipped': '#F44336'
        }
        color = colors.get(obj.completion_status, '#757575')
        return format_html(
            '<span style="color: {}; font-weight: bold;">● {}</span>',
            color, obj.get_completion_status_display()
        )
    completion_status_display.short_description = 'وضعیت'
    
    def duration_display(self, obj):
        if obj.duration_seconds:
            minutes = obj.duration_seconds // 60
            seconds = obj.duration_seconds % 60
            if minutes > 0:
                return f'{minutes}:{seconds:02d}'
            return f'{seconds} ثانیه'
        return '-'
    duration_display.short_description = 'مدت'
    
    def intensity_display(self, obj):
        if obj.intensity_score:
            # نمایش به صورت نوار پیشرفت
            filled = '█' * obj.intensity_score
            empty = '░' * (10 - obj.intensity_score)
            return format_html(
                '<span style="font-family: monospace;">{}{}</span> ({})',
                filled, empty, obj.intensity_score
            )
        return '-'
    intensity_display.short_description = 'شدت'

# تنظیمات کلی پنل ادمین
admin.site.site_header = "پنل مدیریت ورزش‌های تخصصی"
admin.site.site_title = "مدیریت ورزش"
admin.site.index_title = "خوش آمدید به پنل مدیریت"
