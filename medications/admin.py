from django.contrib import admin
from .models import (
    Medication, 
    MedicationReminder, 
    MedicationLog,
    PushSubscription,
    NotificationLog
)


@admin.register(Medication)
class MedicationAdmin(admin.ModelAdmin):
    list_display = ['drug_name', 'patient', 'dose', 'unit', 'is_active', 'created_at']
    list_filter = ['is_active', 'unit', 'created_at']
    search_fields = ['drug_name', 'patient__user__first_name']
    date_hierarchy = 'created_at'


@admin.register(MedicationLog)
class MedicationLogAdmin(admin.ModelAdmin):
    list_display = ['medication', 'taken_at', 'was_taken']
    list_filter = ['was_taken', 'taken_at']
    date_hierarchy = 'taken_at'


@admin.register(MedicationReminder)
class MedicationReminderAdmin(admin.ModelAdmin):
    list_display = ['medication', 'reminder_time', 'is_sent', 'is_active']
    list_filter = ['is_sent', 'is_active']


@admin.register(PushSubscription)
class PushSubscriptionAdmin(admin.ModelAdmin):
    list_display = ['patient', 'is_active', 'created_at', 'last_used']
    list_filter = ['is_active', 'created_at']
    search_fields = ['patient__user__first_name', 'endpoint']


@admin.register(NotificationLog)
class NotificationLogAdmin(admin.ModelAdmin):
    list_display = ['patient', 'notification_type', 'title', 'sent_at', 'was_clicked']
    list_filter = ['notification_type', 'was_clicked', 'sent_at']
    search_fields = ['title', 'body']
    date_hierarchy = 'sent_at'
