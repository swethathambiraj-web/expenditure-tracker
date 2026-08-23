"""
URL routing for Mitigation app.
"""

from django.urls import path
from .views import mitigation_analysis_view

urlpatterns = [
    path('', mitigation_analysis_view, name='mitigation-analysis'),
]
