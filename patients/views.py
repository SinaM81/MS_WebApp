# patients/views.py
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import Patient
from .serializers import PatientSerializer, RegisterSerializer, PhoneNumberTokenObtainPairSerializer

# مرحله ۳: View جدید برای گرفتن اطلاعات کاربر لاگین کرده
class CurrentUserView(APIView):
    """
    اطلاعات کاربری که لاگین کرده را برمی‌گرداند.
    این endpoint برای این استفاده می‌شود که فرانت‌اند در زمان بارگذاری صفحه،
    با استفاده از توکن ذخیره‌شده، اطلاعات کاربر را دریافت کند.
    """
    permission_classes = [IsAuthenticated] # این مسیر حتما باید محافظت‌شده باشد

    def get(self, request):
        # request.user به صورت خودکار توسط JWTAuthentication پر می‌شود
        serializer = PatientSerializer(request.user)
        return Response(serializer.data)

class UpdateProfileView(generics.UpdateAPIView):
    """
    برای آپدیت پروفایل کاربر استفاده می‌شود.
    """
    serializer_class = PatientSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        # کاربر فقط می‌تواند پروفایل خودش را آپدیت کند
        return self.request.user

class RegisterView(generics.CreateAPIView):
    """
    برای ثبت‌نام کاربر جدید استفاده می‌شود.
    """
    queryset = Patient.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny] # ثبت‌نام نباید نیاز به لاگین داشته باشد

    def create(self, request, *args, **kwargs):
        print(request.data)  # برای دیباگ خوب است
        return super().create(request, *args, **kwargs)

class PhoneNumberTokenObtainPairView(TokenObtainPairView):
    """
    برای لاگین با شماره تلفن و دریافت توکن JWT استفاده می‌شود.
    """
    serializer_class = PhoneNumberTokenObtainPairSerializer
    permission_classes = [AllowAny] # لاگین نباید نیاز به لاگین داشته باشد
