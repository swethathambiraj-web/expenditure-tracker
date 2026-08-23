"""
Management command to seed rich demo data for testing and frontend evaluation.
"""

from datetime import date, timedelta
from decimal import Decimal
from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token
from core.constants import ExpenseCategory, ExpenseType, PaymentMethod
from expenses.models import Expense
from savings.models import MonthlyFinance, SavingsGoal


class Command(BaseCommand):
    help = 'Seeds sample demo user, expenses, savings goals, and budgets.'

    def handle(self, *args, **options):
        self.stdout.write("Seeding demo data...")

        # 1. Create Demo User
        username = 'demouser'
        email = 'demo@example.com'
        password = 'password123'

        user, created = User.objects.get_or_create(
            username=username,
            defaults={'email': email, 'first_name': 'Alex Johnson'}
        )
        user.set_password(password)
        user.save()

        profile = user.profile
        profile.default_monthly_budget = Decimal('25000.00')
        profile.default_monthly_income = Decimal('35000.00')
        profile.currency_symbol = '₹'
        profile.save()

        token, _ = Token.objects.get_or_create(user=user)

        # Clear existing expenses/goals for this user for fresh demo
        Expense.objects.filter(user=user).delete()
        MonthlyFinance.objects.filter(user=user).delete()
        SavingsGoal.objects.filter(user=user).delete()

        today = date.today()
        current_month_str = today.strftime("%Y-%m")

        # 2. Monthly Finance
        MonthlyFinance.objects.create(
            user=user,
            month=current_month_str,
            income=Decimal('35000.00'),
            budget=Decimal('25000.00'),
            notes='Standard monthly budget for ' + current_month_str
        )

        # 3. Seed Realistic Expenses
        demo_expenses = [
            # Recurring
            (10000.00, ExpenseCategory.RENT, 'Apartment Rent', today.replace(day=1), ExpenseType.MONTHLY, PaymentMethod.NET_BANKING, True),
            (649.00, ExpenseCategory.SUBSCRIPTION, 'Netflix Premium Plan', today.replace(day=3), ExpenseType.MONTHLY, PaymentMethod.CREDIT_CARD, True),
            (199.00, ExpenseCategory.SUBSCRIPTION, 'Spotify Duo', today.replace(day=5), ExpenseType.MONTHLY, PaymentMethod.UPI, True),
            (799.00, ExpenseCategory.UTILITIES, 'Broadband Internet 100Mbps', today.replace(day=6), ExpenseType.MONTHLY, PaymentMethod.UPI, True),
            (1200.00, ExpenseCategory.GYM, 'Monthly Gym Membership', today.replace(day=2), ExpenseType.MONTHLY, PaymentMethod.UPI, True),

            # Daily / Variable
            (180.00, ExpenseCategory.FOOD, 'Office Lunch at Bistro', today, ExpenseType.DAILY, PaymentMethod.UPI, False),
            (350.00, ExpenseCategory.FOOD, 'Dinner Delivery (Zomato)', today - timedelta(days=1), ExpenseType.DAILY, PaymentMethod.UPI, False),
            (1200.00, ExpenseCategory.FOOD, 'Weekly Groceries & Vegetables', today - timedelta(days=2), ExpenseType.DAILY, PaymentMethod.DEBIT_CARD, False),
            (850.00, ExpenseCategory.FOOD, 'Weekend Dining Out with Friends', today - timedelta(days=3), ExpenseType.DAILY, PaymentMethod.CREDIT_CARD, False),
            (2200.00, ExpenseCategory.SHOPPING, 'Sneakers & Casual Tees', today - timedelta(days=4), ExpenseType.DAILY, PaymentMethod.CREDIT_CARD, False),
            (650.00, ExpenseCategory.OUTING, 'Movie Night + Popcorn', today - timedelta(days=5), ExpenseType.DAILY, PaymentMethod.UPI, False),
            (250.00, ExpenseCategory.TRANSPORTATION, 'Cab to Client Meeting', today - timedelta(days=2), ExpenseType.DAILY, PaymentMethod.UPI, False),
            (150.00, ExpenseCategory.TRANSPORTATION, 'Metro Metro SmartCard Recharge', today - timedelta(days=4), ExpenseType.DAILY, PaymentMethod.UPI, False),
            (450.00, ExpenseCategory.MEDICAL, 'Pharmacy Medicines & Vitamins', today - timedelta(days=6), ExpenseType.DAILY, PaymentMethod.CASH, False),
        ]

        for amt, cat, desc, exp_date, exp_type, pay_method, recurring in demo_expenses:
            # Ensure day doesn't exceed current day
            actual_date = min(today, exp_date)
            Expense.objects.create(
                user=user,
                amount=Decimal(str(amt)),
                category=cat,
                description=desc,
                date=actual_date,
                expense_type=exp_type,
                payment_method=pay_method,
                is_recurring=recurring,
            )

        # 4. Seed Savings Goals
        SavingsGoal.objects.create(
            user=user,
            name='Emergency Fund (6 Months)',
            target_amount=Decimal('60000.00'),
            current_amount=Decimal('35000.00'),
            target_date=today + timedelta(days=120),
            is_completed=False,
        )
        SavingsGoal.objects.create(
            user=user,
            name='MacBook Pro M3',
            target_amount=Decimal('120000.00'),
            current_amount=Decimal('48000.00'),
            target_date=today + timedelta(days=240),
            is_completed=False,
        )
        SavingsGoal.objects.create(
            user=user,
            name='Goa Vacation Trip',
            target_amount=Decimal('15000.00'),
            current_amount=Decimal('15000.00'),
            target_date=today + timedelta(days=30),
            is_completed=True,
        )

        self.stdout.write(self.style.SUCCESS("[OK] Successfully seeded demo data!"))
        self.stdout.write(self.style.SUCCESS(f"  Demo Account: {email} (Username: {username})"))
        self.stdout.write(self.style.SUCCESS(f"  Password: {password}"))
        self.stdout.write(self.style.SUCCESS(f"  Auth Token: {token.key}"))
