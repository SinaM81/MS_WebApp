from django.contrib import admin
from .models import DailyLog

@admin.register(DailyLog)
class DailyLogAdmin(admin.ModelAdmin):
    list_display = ('patient', 'log_date', 'mood', 'activity_level_score', 'fatigue_level', 'had_seizure')
    list_filter = ('mood', 'had_seizure', 'log_date')
    search_fields = ('patient__first_name', 'patient__last_name')
