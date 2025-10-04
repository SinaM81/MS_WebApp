from rest_framework import serializers
from .models import Medication, MedicationReminder

class MedicationReminderSerializer(serializers.ModelSerializer):
    class Meta:
        model = MedicationReminder
        fields = '__all__'


class MedicationSerializer(serializers.ModelSerializer):
    reminders = MedicationReminderSerializer(many=True, read_only=True)
    patient_name = serializers.CharField(source='patient.__str__', read_only=True)

    class Meta:
        model = Medication
        fields = '__all__'
