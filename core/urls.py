from django.contrib import admin
from django.urls import path, include
from rest_framework import routers
from rest_framework_simplejwt.views import TokenRefreshView

# Import Views
from blog.views import BlogViewSet
from patients.views import RegisterView, UpdateProfileView, PhoneNumberTokenObtainPairView, CurrentUserView # اضافه شد
from daily_logs.views import DailyLogViewSet
from medications.views import MedicationViewSet, MedicationReminderViewSet
from feedback.views import FeedbackViewSet
from therapy.views import TherapyContentViewSet

# Router for ViewSets
router = routers.DefaultRouter()
router.register(r'blogs', BlogViewSet, basename='blog')
router.register(r'daily_logs', DailyLogViewSet)
router.register(r'medications', MedicationViewSet, basename='medication')
router.register(r'medication_reminders', MedicationReminderViewSet, basename='medicationreminder')
router.register(r'feedback', FeedbackViewSet)
router.register(r'therapy', TherapyContentViewSet)

# URL Patterns
urlpatterns = [
    path('admin/', admin.site.urls),

    # === Auth & User API Routes ===
    path('api/register/', RegisterView.as_view(), name='register'),
    path('api/login/', PhoneNumberTokenObtainPairView.as_view(), name='phone_login'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/update-profile/', UpdateProfileView.as_view(), name='update_profile'),
    path('api/me/', CurrentUserView.as_view(), name='current_user'), # اضافه شد: مسیر جدید برای گرفتن اطلاعات کاربر

    # === Custom API Routes ===
    # اصلاح شد: پیشوند /api/ برای هماهنگی به این مسیر اضافه شد
    path('api/blogs/category/<slug:slug>/', BlogViewSet.as_view({'get': 'list'}), name='blog-category-list'),

    # === DRF Router for ViewSets ===
    # همه مسیرهای ثبت‌شده در روتر به صورت خودکار پیشوند /api/ را می‌گیرند
    path('api/', include(router.urls)),
]
