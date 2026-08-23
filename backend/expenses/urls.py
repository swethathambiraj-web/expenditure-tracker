"""
URL routes for Expenses app.
"""

from django.urls import path
from .views import (
    expense_list_create_view,
    expense_detail_view,
    categories_list_view,
    daily_expenses_view,
    weekly_expenses_view,
    monthly_expenses_view,
)

urlpatterns = [
    path('', expense_list_create_view, name='expense-list-create'),
    path('<int:pk>/', expense_detail_view, name='expense-detail'),
    path('categories/', categories_list_view, name='expense-categories'),
    path('daily/', daily_expenses_view, name='expense-daily'),
    path('weekly/', weekly_expenses_view, name='expense-weekly'),
    path('monthly/', monthly_expenses_view, name='expense-monthly'),
]
