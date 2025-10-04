from django.contrib import admin
from .models import Feedback

@admin.register(Feedback)
class FeedbackAdmin(admin.ModelAdmin):
    list_display = ('patient', 'feedback_type', 'rating', 'created_at')
    list_filter = ('feedback_type', 'rating')
    search_fields = ('message', 'patient__first_name', 'patient__last_name')
