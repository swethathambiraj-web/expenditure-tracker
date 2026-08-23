"""
Tests for Mitigation rule-based recommendation engine.
"""

from datetime import date
from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from rest_framework import status
from rest_framework.authtoken.models import Token
from core.constants import ExpenseCategory
from expenses.models import Expense


class MitigationTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='mituser', email='mit@test.com', password='pw')
        self.token = Token.objects.create(user=self.user)
        self.client = APIClient()
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token.key}')

    def test_mitigation_with_no_expenses(self):
        res = self.client.get('/api/mitigation/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data['success'])
        self.assertEqual(res.data['data']['total_expenditure'], 0.0)

    def test_mitigation_with_high_discretionary_expenses(self):
        # Create heavy food and subscription spend
        Expense.objects.create(
            user=self.user,
            amount=6500.00,
            category=ExpenseCategory.FOOD,
            description='Online Orders',
            date=date.today()
        )
        Expense.objects.create(
            user=self.user,
            amount=1800.00,
            category=ExpenseCategory.SUBSCRIPTION,
            description='Various OTT',
            date=date.today()
        )

        res = self.client.get(f'/api/mitigation/?month={date.today().strftime("%Y-%m")}')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data['success'])

        data = res.data['data']
        self.assertGreater(data['total_potential_savings'], 0)
        self.assertGreater(len(data['recommendations']), 0)

        # Verify recommendations contain actionable guidance & safe wording
        recs = data['recommendations']
        categories = [r['category'] for r in recs]
        self.assertIn(ExpenseCategory.FOOD, categories)
        self.assertIn(ExpenseCategory.SUBSCRIPTION, categories)
