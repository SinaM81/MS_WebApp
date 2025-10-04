from rest_framework import serializers
from .models import TherapyContent

class TherapyContentSerializer(serializers.ModelSerializer):
    class Meta:
        model = TherapyContent
        fields = '__all__'
