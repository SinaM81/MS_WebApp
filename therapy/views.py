from rest_framework import viewsets
from .models import TherapyContent
from .serializers import TherapyContentSerializer

class TherapyContentViewSet(viewsets.ModelViewSet):
    queryset = TherapyContent.objects.filter(is_active=True)
    serializer_class = TherapyContentSerializer
