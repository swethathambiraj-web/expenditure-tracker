"""
URL routes for user authentication and profile.
"""

from django.urls import path
from .views import register_view, login_view, logout_view, profile_view

urlpatterns = [
    path('register/', register_view, name='auth-register'),
    path('login/', login_view, name='auth-login'),
    path('logout/', logout_view, name='auth-logout'),
    path('profile/', profile_view, name='auth-profile'),
]
