from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'medications', views.MedicationViewSet, basename='medication')
router.register(r'reminders', views.MedicationReminderViewSet, basename='reminder')

urlpatterns = [
    # ViewSet routes
    path('', include(router.urls)),
    
    # Dashboard
    path('dashboard/', views.medication_dashboard, name='medication-dashboard'),
    
    # Push Notification endpoints
    path('notifications/subscribe/', views.subscribe_push, name='push-subscribe'),
    path('notifications/unsubscribe/', views.unsubscribe_push, name='push-unsubscribe'),
    path('notifications/history/', views.notification_history, name='notification-history'),
    path('notifications/clicked/<int:notification_id>/', views.mark_notification_clicked, name='notification-clicked'),
    path('notifications/test/', views.test_notification, name='notification-test'),
]
