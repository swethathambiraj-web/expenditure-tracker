"""
URL configuration for Expenditure Tracker project.
"""

from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('users.urls')),
    path('api/expenses/', include('expenses.urls')),
    path('api/dashboard/', include('expenses.dashboard_urls')),
    path('api/mitigation/', include('mitigation.urls')),
    path('api/savings/', include('savings.urls')),
]
