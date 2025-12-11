# therapy/admin.py
from django.contrib import admin
from .models import (
    Questionnaire,
    QuestionCategory, 
    Question,
    QuestionnaireResponse,
    Answer
)

# ========================================
# Inline برای نمایش سؤالات در صفحه پرسشنامه
# ========================================
class QuestionInline(admin.TabularInline):
    model = Question
    extra = 1
    fields = ['question_number', 'text', 'category', 'min_score', 'max_score']
    ordering = ['question_number']


class QuestionCategoryInline(admin.TabularInline):
    model = QuestionCategory
    extra = 0
    fields = ['name', 'code', 'order']


# ========================================
# Admin پرسشنامه
# ========================================
@admin.register(Questionnaire)
class QuestionnaireAdmin(admin.ModelAdmin):
    list_display = ['name', 'type_code', 'total_questions', 'is_active', 'created_at']
    list_filter = ['is_active', 'type_code']
    search_fields = ['name', 'description']
    inlines = [QuestionCategoryInline, QuestionInline]
    
    fieldsets = (
        ('اطلاعات اصلی', {
            'fields': ('name', 'type_code', 'is_active')
        }),
        ('توضیحات', {
            'fields': ('description', 'instructions')
        }),
        ('تنظیمات', {
            'fields': ('total_questions', 'estimated_time')
        }),
    )


# ========================================
# Admin دسته‌بندی سؤالات
# ========================================
@admin.register(QuestionCategory)
class QuestionCategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'questionnaire', 'code', 'order']
    list_filter = ['questionnaire']
    ordering = ['questionnaire', 'order']


# ========================================
# Admin سؤالات
# ========================================
@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ['questionnaire', 'question_number', 'category', 'text_preview']
    list_filter = ['questionnaire', 'category']
    search_fields = ['text']
    ordering = ['questionnaire', 'question_number']
    
    def text_preview(self, obj):
        """نمایش 50 کاراکتر اول متن سؤال"""
        return obj.text[:50] + '...' if len(obj.text) > 50 else obj.text
    text_preview.short_description = 'متن سؤال'


# ========================================
# Inline برای پاسخ‌ها
# ========================================
class AnswerInline(admin.TabularInline):
    model = Answer
    extra = 0
    fields = ['question', 'score', 'answered_at']
    readonly_fields = ['answered_at']
    ordering = ['question__question_number']


# ========================================
# Admin پاسخ‌نامه‌ها
# ========================================
@admin.register(QuestionnaireResponse)
class QuestionnaireResponseAdmin(admin.ModelAdmin):
    list_display = ['user', 'questionnaire', 'status', 'total_score', 'started_at', 'completed_at']
    list_filter = ['status', 'questionnaire', 'started_at']
    search_fields = ['user__username', 'user__first_name', 'user__last_name']
    readonly_fields = ['started_at', 'total_score', 'category_scores']
    inlines = [AnswerInline]
    
    fieldsets = (
        ('اطلاعات اصلی', {
            'fields': ('user', 'questionnaire', 'status')
        }),
        ('زمان‌ها', {
            'fields': ('started_at', 'completed_at')
        }),
        ('نمرات', {
            'fields': ('total_score', 'category_scores')
        }),
    )
    
    actions = ['calculate_scores_action']
    
    def calculate_scores_action(self, request, queryset):
        """Action برای محاسبه مجدد نمرات"""
        for response in queryset:
            response.calculate_scores()
        self.message_user(request, f"نمرات {queryset.count()} پاسخ‌نامه محاسبه شد.")
    calculate_scores_action.short_description = "محاسبه مجدد نمرات"


# ========================================
# Admin پاسخ‌ها
# ========================================
@admin.register(Answer)
class AnswerAdmin(admin.ModelAdmin):
    list_display = ['response', 'question', 'score', 'answered_at']
    list_filter = ['score', 'response__questionnaire']
    search_fields = ['response__user__username']
    readonly_fields = ['answered_at']
