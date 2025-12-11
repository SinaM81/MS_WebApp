# therapy/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    QuestionnaireViewSet,
    QuestionViewSet,
    QuestionCategoryViewSet,
    QuestionnaireResponseViewSet
)

router = DefaultRouter()
router.register(r'questionnaires', QuestionnaireViewSet, basename='questionnaire')
router.register(r'questions', QuestionViewSet, basename='question')
router.register(r'categories', QuestionCategoryViewSet, basename='question-category')
router.register(r'responses', QuestionnaireResponseViewSet, basename='response')

urlpatterns = [
    path('', include(router.urls)),
]
