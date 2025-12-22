import os
import sys

# Add the app directory to the path
sys.path.insert(0, os.path.dirname(__file__))

# Set the settings module
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings_production')

# Import and create the application
from django.core.wsgi import get_wsgi_application
application = get_wsgi_application()
