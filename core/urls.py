from django.contrib import admin
from django.urls import path, include
from rest_framework import routers
from rest_framework_simplejwt.views import TokenRefreshView
from django.conf import settings
from django.conf.urls.static import static

# ===============================================================
# Import Views
# ===============================================================
from blog.views import BlogViewSet
from patients.views import (
    RegisterView, 
    UpdateProfileView, 
    PhoneNumberTokenObtainPairView, 
    CurrentUserView
)
from daily_logs.views import DailyLogViewSet
from medications.views import (
    MedicationViewSet, 
    MedicationReminderViewSet, 
    medication_dashboard,
    subscribe_push,
    unsubscribe_push,
    notification_history,
    mark_notification_clicked,
    test_notification
)
from feedback.views import FeedbackViewSet


# ===============================================================
# Router for ViewSets
# ===============================================================
router = routers.DefaultRouter()
router.register(r'blogs', BlogViewSet, basename='blog')
router.register(r'daily_logs', DailyLogViewSet, basename='dailylog')
router.register(r'medications', MedicationViewSet, basename='medication')
router.register(r'medication_reminders', MedicationReminderViewSet, basename='medicationreminder')
router.register(r'feedback', FeedbackViewSet, basename='feedback')


# ===============================================================
# URL Patterns
# ===============================================================
urlpatterns = [
    # === Admin ===
    path('admin/', admin.site.urls),

    # === Auth & User API Routes ===
    path('api/register/', RegisterView.as_view(), name='register'),
    path('api/login/', PhoneNumberTokenObtainPairView.as_view(), name='phone_login'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/update-profile/', UpdateProfileView.as_view(), name='update_profile'),
    path('api/me/', CurrentUserView.as_view(), name='current_user'),
    
    # === Include App URLs ===
    path('api/therapy/', include('therapy.urls')),
    path('api/exercises/', include('exercises.urls')),
    
    # === Blog Custom Routes ===
    path('api/blogs/category/<slug:slug>/', BlogViewSet.as_view({'get': 'list'}), name='blog-category-list'),
    
    # === Medication Dashboard ===
    path('api/medications/dashboard/', medication_dashboard, name='medication-dashboard'),
    
    # === Push Notifications ===
    path('api/notifications/subscribe/', subscribe_push, name='push-subscribe'),
    path('api/notifications/unsubscribe/', unsubscribe_push, name='push-unsubscribe'),
    path('api/notifications/history/', notification_history, name='notification-history'),
    path('api/notifications/clicked/<int:notification_id>/', mark_notification_clicked, name='notification-clicked'),
    path('api/notifications/test/', test_notification, name='notification-test'),
    
    # === DRF Router (باید آخر باشد) ===
    path('api/', include(router.urls)),
]


# ===============================================================
# Static & Media Files (Development Only)
# ===============================================================
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
