# exercises/urls.py

from rest_framework.routers import DefaultRouter
from .views import (
    ExerciseCategoryViewSet,
    MuscleGroupViewSet,
    ExerciseViewSet,
    ExerciseProgramViewSet,
    UserExerciseLogViewSet
)

router = DefaultRouter()
router.register(r'categories', ExerciseCategoryViewSet)
router.register(r'muscles', MuscleGroupViewSet)
router.register(r'exercises', ExerciseViewSet)
router.register(r'programs', ExerciseProgramViewSet)
router.register(r'logs', UserExerciseLogViewSet, basename='user-exercise-log')

urlpatterns = router.urls
