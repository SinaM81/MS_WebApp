# patients/views.py
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from .models import Patient
from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import PatientSerializer, RegisterSerializer, PhoneNumberTokenObtainPairSerializer


class UpdateProfileView(generics.UpdateAPIView):
    serializer_class = PatientSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user

class RegisterView(generics.CreateAPIView):
    queryset = Patient.objects.all()
    serializer_class = RegisterSerializer
    def create(self, request, *args, **kwargs):
        print(request.data)  # برای دیدن داده‌ای که اومده
        return super().create(request, *args, **kwargs)

class PhoneNumberTokenObtainPairView(TokenObtainPairView):
    username_field = 'phone_number'

    def get_token(self, user):
        token = super().get_token(user)
        token['phone_number'] = user.phone_number
        return token