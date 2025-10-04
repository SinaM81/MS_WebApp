from rest_framework import serializers
from .models import Patient
from django.contrib.auth.hashers import make_password
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import authenticate

# -----------------
# پروفایل
# -----------------
class PatientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Patient
        fields = [
            'id', 'first_name', 'last_name', 'phone_number',
            'birth_date_text', 'gender', 'education_level',
            'employment_status', 'diagnosis_date_text', 'ms_type',
            'monthly_seizure_frequency', 'daily_seizure_frequency',
            'created_at'
        ]
        read_only_fields = ['id', 'created_at', 'phone_number']

# -----------------
# ثبت‌نام
# -----------------
class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = Patient
        fields = ['id', 'phone_number', 'password']

    def create(self, validated_data):
        validated_data['password'] = make_password(validated_data['password'])
        return super().create(validated_data)

# -----------------
# لاگین با شماره موبایل
# -----------------
class PhoneNumberTokenObtainPairSerializer(TokenObtainPairSerializer):
    username_field = 'phone_number'

    def validate(self, attrs):
        phone_number = attrs.get('phone_number')
        password = attrs.get('password')

        if not phone_number or not password:
            raise serializers.ValidationError('شماره موبایل و رمز عبور الزامی است.')

        user = authenticate(phone_number=phone_number, password=password)

        if not user:
            raise serializers.ValidationError('شماره موبایل یا رمز عبور اشتباه است.')

        return super().validate(attrs)
