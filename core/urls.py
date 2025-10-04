from django.contrib import admin
from django.urls import path, include
from rest_framework import routers
from blog.views import BlogViewSet
from patients.views import RegisterView, UpdateProfileView, PhoneNumberTokenObtainPairView
from daily_logs.views import DailyLogViewSet
from medications.views import MedicationViewSet, MedicationReminderViewSet
from feedback.views import FeedbackViewSet
from therapy.views import TherapyContentViewSet
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView


router = routers.DefaultRouter()
router.register(r'blogs', BlogViewSet, basename='blog')
router.register(r'daily_logs', DailyLogViewSet)
router.register(r'medications', MedicationViewSet)
router.register(r'medication_reminders', MedicationReminderViewSet)
router.register(r'feedback', FeedbackViewSet)
router.register(r'therapy', TherapyContentViewSet)


urlpatterns = [
    path('admin/', admin.site.urls),

    # مسیرهای ویژه Auth
    path('api/register/', RegisterView.as_view(), name='register'),
    path('api/login/', PhoneNumberTokenObtainPairView.as_view(), name='phone_login'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/update-profile/', UpdateProfileView.as_view(), name='update_profile'),

    # مسیر دسته‌بندی بلاگ
    path('blogs/category/<slug:slug>/', BlogViewSet.as_view({'get': 'list'})),

    # مسیرهای ViewSet
    path('', include(router.urls)),
]
