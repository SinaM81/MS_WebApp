from rest_framework import serializers
from .models import (
    Medication, 
    MedicationReminder, 
    MedicationLog,
    PushSubscription,
    NotificationLog
)


class MedicationSerializer(serializers.ModelSerializer):
    next_dose = serializers.SerializerMethodField()
    taken_today = serializers.SerializerMethodField()
    
    class Meta:
        model = Medication
        fields = [
            'id', 'drug_name', 'dose', 'unit', 'frequency_hours',
            'start_date', 'end_date', 'notes', 'is_active',
            'times_per_day', 'dosage_times', 'created_at',
            'next_dose', 'taken_today'
        ]
        read_only_fields = ['id', 'created_at']
    
    def get_next_dose(self, obj):
        next_time = obj.get_next_dose_time()
        return next_time.isoformat() if next_time else None
    
    def get_taken_today(self, obj):
        return obj.was_taken_today()


class MedicationReminderSerializer(serializers.ModelSerializer):
    medication_name = serializers.CharField(
        source='medication.drug_name', 
        read_only=True
    )
    
    class Meta:
        model = MedicationReminder
        fields = [
            'id', 'medication', 'medication_name', 
            'reminder_time', 'is_sent', 'is_active'
        ]


class MedicationLogSerializer(serializers.ModelSerializer):
    medication_name = serializers.CharField(
        source='medication.drug_name', 
        read_only=True
    )
    
    class Meta:
        model = MedicationLog
        fields = [
            'id', 'medication', 'medication_name',
            'taken_at', 'was_taken', 'notes'
        ]
        read_only_fields = ['id', 'taken_at']


class PushSubscriptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = PushSubscription
        fields = ['id', 'endpoint', 'is_active', 'created_at', 'last_used']
        read_only_fields = ['id', 'created_at', 'last_used']


class NotificationLogSerializer(serializers.ModelSerializer):
    medication_name = serializers.CharField(
        source='medication.drug_name', 
        read_only=True,
        default=None
    )
    type_display = serializers.CharField(
        source='get_notification_type_display',
        read_only=True
    )
    
    class Meta:
        model = NotificationLog
        fields = [
            'id', 'notification_type', 'type_display', 'title', 'body', 
            'medication', 'medication_name', 'sent_at', 
            'was_clicked', 'clicked_at'
        ]
