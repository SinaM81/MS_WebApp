from django.contrib import admin
from .models import Medication, MedicationReminder

class MedicationReminderInline(admin.TabularInline):
    model = MedicationReminder
    extra = 1

@admin.register(Medication)
class MedicationAdmin(admin.ModelAdmin):
    list_display = ('patient', 'drug_name', 'dose', 'unit', 'frequency_hours', 'start_date', 'end_date')
    list_filter = ('start_date', 'end_date', 'unit')
    search_fields = ('drug_name', 'patient__first_name', 'patient__last_name')
    inlines = [MedicationReminderInline]


@admin.register(MedicationReminder)
class MedicationReminderAdmin(admin.ModelAdmin):
    list_display = ('medication', 'reminder_time', 'is_active')
    list_filter = ('is_active',)
