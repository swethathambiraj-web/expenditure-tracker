"""
Tests for Savings, Goals, and Investment calculator.
"""

from datetime import date
from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from rest_framework import status
from rest_framework.authtoken.models import Token
from core.constants import ExpenseCategory
from expenses.models import Expense
from .models import SavingsGoal, MonthlyFinance


class SavingsTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='savuser', email='sav@test.com', password='pw')
        self.token = Token.objects.create(user=self.user)
        self.client = APIClient()
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token.key}')

    def test_savings_summary_and_rate(self):
        # Set income = 30000
        MonthlyFinance.objects.create(
            user=self.user,
            month=date.today().strftime("%Y-%m"),
            income=30000.00,
            budget=20000.00
        )
        # Create expenses = 20000
        Expense.objects.create(
            user=self.user,
            amount=20000.00,
            category=ExpenseCategory.RENT,
            description='Rent',
            date=date.today()
        )

        res = self.client.get(f'/api/savings/?month={date.today().strftime("%Y-%m")}')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data['success'])

        data = res.data['data']
        self.assertEqual(data['monthly_income'], 30000.00)
        self.assertEqual(data['monthly_expenses'], 20000.00)
        self.assertEqual(data['current_savings'], 10000.00)
        # 10000 / 30000 * 100 = 33.33%
        self.assertEqual(data['savings_rate_percentage'], 33.33)

    def test_savings_goals_crud(self):
        # Create Goal
        create_res = self.client.post('/api/savings/goals/', {
            'name': 'Emergency Fund',
            'target_amount': 50000.00,
            'current_amount': 25000.00,
            'target_date': '2026-12-31',
        }, format='json')

        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        goal_id = create_res.data['data']['id']
        self.assertEqual(create_res.data['data']['progress_percentage'], 50.0)
        self.assertEqual(create_res.data['data']['remaining_amount'], 25000.0)

        # Update Goal
        up_res = self.client.put(f'/api/savings/goals/{goal_id}/', {
            'current_amount': 50000.00,
        }, format='json')
        self.assertEqual(up_res.status_code, status.HTTP_200_OK)
        self.assertEqual(up_res.data['data']['progress_percentage'], 100.0)
        self.assertTrue(up_res.data['data']['is_completed'])

        # Delete Goal
        del_res = self.client.delete(f'/api/savings/goals/{goal_id}/')
        self.assertEqual(del_res.status_code, status.HTTP_200_OK)

    def test_investment_calculator(self):
        calc_client = APIClient()  # Unauthenticated allowed
        payload = {
            'initial_investment': 10000,
            'monthly_contribution': 1000,
            'annual_return_rate': 12,
            'duration_years': 5,
        }
        res = calc_client.post('/api/savings/investments/calculate/', payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data['success'])

        data = res.data['data']
        self.assertEqual(data['initial_investment'], 10000)
        self.assertEqual(data['duration_years'], 5)
        # Total principal = 10000 + (1000 * 60) = 70000
        self.assertEqual(data['total_principal_invested'], 70000.0)
        self.assertGreater(data['estimated_future_value'], 70000.0)
        self.assertEqual(data['rule_of_72_doubling_years'], 6.0)  # 72 / 12 = 6.0
        self.assertEqual(len(data['yearly_progression']), 5)
        self.assertIn('disclaimer', data)
