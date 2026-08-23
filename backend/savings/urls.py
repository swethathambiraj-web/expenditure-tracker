"""
URL routing for Savings, Goals, and Investment calculator.
"""

from django.urls import path
from .views import (
    savings_summary_view,
    monthly_finance_view,
    savings_goals_list_create_view,
    savings_goal_detail_view,
    investment_calculator_view,
)

urlpatterns = [
    path('', savings_summary_view, name='savings-summary'),
    path('monthly-finance/', monthly_finance_view, name='savings-monthly-finance'),
    path('goals/', savings_goals_list_create_view, name='savings-goals-list-create'),
    path('goals/<int:pk>/', savings_goal_detail_view, name='savings-goal-detail'),
    path('investments/calculate/', investment_calculator_view, name='investment-calculate'),
]
