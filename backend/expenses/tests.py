"""
Tests for expenses CRUD, isolation, and aggregations.
"""

from datetime import date
from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from rest_framework import status
from rest_framework.authtoken.models import Token
from core.constants import ExpenseCategory, ExpenseType, PaymentMethod
from .models import Expense


class ExpenseTests(TestCase):
    def setUp(self):
        self.user1 = User.objects.create_user(username='u1', email='u1@test.com', password='pw1')
        self.token1 = Token.objects.create(user=self.user1)

        self.user2 = User.objects.create_user(username='u2', email='u2@test.com', password='pw2')
        self.token2 = Token.objects.create(user=self.user2)

        self.client1 = APIClient()
        self.client1.credentials(HTTP_AUTHORIZATION=f'Token {self.token1.key}')

        self.client2 = APIClient()
        self.client2.credentials(HTTP_AUTHORIZATION=f'Token {self.token2.key}')

    def test_create_and_list_expense(self):
        create_res = self.client1.post('/api/expenses/', {
            'amount': 250.00,
            'category': 'FOOD',
            'description': 'Lunch',
            'date': str(date.today()),
            'payment_method': 'UPI',
        }, format='json')

        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(create_res.data['success'])
        exp_id = create_res.data['data']['id']

        list_res = self.client1.get('/api/expenses/')
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_res.data['data']), 1)

    def test_user_data_isolation(self):
        # Create expense as user 1
        exp = Expense.objects.create(
            user=self.user1,
            amount=500.00,
            category=ExpenseCategory.RENT,
            description='Room Rent',
            date=date.today()
        )

        # User 2 list should be empty
        list_res = self.client2.get('/api/expenses/')
        self.assertEqual(len(list_res.data['data']), 0)

        # User 2 cannot access user 1's expense
        detail_res = self.client2.get(f'/api/expenses/{exp.id}/')
        self.assertEqual(detail_res.status_code, status.HTTP_404_NOT_FOUND)

        # User 2 cannot delete user 1's expense
        del_res = self.client2.delete(f'/api/expenses/{exp.id}/')
        self.assertEqual(del_res.status_code, status.HTTP_404_NOT_FOUND)

    def test_daily_weekly_monthly_and_dashboard(self):
        Expense.objects.create(
            user=self.user1,
            amount=150.00,
            category=ExpenseCategory.FOOD,
            description='Breakfast',
            date=date.today()
        )
        Expense.objects.create(
            user=self.user1,
            amount=649.00,
            category=ExpenseCategory.SUBSCRIPTION,
            description='Netflix',
            date=date.today(),
            is_recurring=True
        )

        # Daily
        daily_res = self.client1.get(f'/api/expenses/daily/?date={date.today()}')
        self.assertEqual(daily_res.status_code, status.HTTP_200_OK)
        self.assertEqual(daily_res.data['data']['total_spent'], 799.00)

        # Weekly
        weekly_res = self.client1.get(f'/api/expenses/weekly/?date={date.today()}')
        self.assertEqual(weekly_res.status_code, status.HTTP_200_OK)
        self.assertEqual(weekly_res.data['data']['total_spent'], 799.00)

        # Monthly
        monthly_res = self.client1.get(f'/api/expenses/monthly/?month={date.today().strftime("%Y-%m")}')
        self.assertEqual(monthly_res.status_code, status.HTTP_200_OK)
        self.assertEqual(monthly_res.data['data']['total_spent'], 799.00)
        self.assertEqual(monthly_res.data['data']['recurring_total'], 649.00)

        # Dashboard
        dash_res = self.client1.get('/api/dashboard/')
        self.assertEqual(dash_res.status_code, status.HTTP_200_OK)
        self.assertEqual(dash_res.data['data']['today_spending'], 799.00)
        self.assertIn('weekly_chart', dash_res.data['data'])
