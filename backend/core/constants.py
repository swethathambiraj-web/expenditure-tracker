"""
Constants and choice definitions for the Expenditure Tracker.
"""

from django.db import models


class ExpenseCategory(models.TextChoices):
    RENT = 'RENT', 'Rent'
    SUBSCRIPTION = 'SUBSCRIPTION', 'Subscription'
    EDUCATION = 'EDUCATION', 'School / Tuition Fees'
    FOOD = 'FOOD', 'Food'
    LAUNDRY = 'LAUNDRY', 'Laundry'
    GYM = 'GYM', 'Gym'
    MISCELLANEOUS = 'MISCELLANEOUS', 'Miscellaneous'
    OUTING = 'OUTING', 'Outing'
    TRAVEL = 'TRAVEL', 'Travel'
    SHOPPING = 'SHOPPING', 'Shopping'
    TRANSPORTATION = 'TRANSPORTATION', 'Transportation'
    ENTERTAINMENT = 'ENTERTAINMENT', 'Entertainment'
    MEDICAL = 'MEDICAL', 'Medical'
    UTILITIES = 'UTILITIES', 'Utilities'
    OTHER = 'OTHER', 'Other'


class ExpenseType(models.TextChoices):
    DAILY = 'DAILY', 'Daily'
    MONTHLY = 'MONTHLY', 'Monthly'


class PaymentMethod(models.TextChoices):
    CASH = 'CASH', 'Cash'
    UPI = 'UPI', 'UPI'
    CREDIT_CARD = 'CREDIT_CARD', 'Credit Card'
    DEBIT_CARD = 'DEBIT_CARD', 'Debit Card'
    NET_BANKING = 'NET_BANKING', 'Net Banking'
    OTHER = 'OTHER', 'Other'


# Category Classifications for Mitigation and Savings Optimization
ESSENTIAL_CATEGORIES = {
    ExpenseCategory.RENT,
    ExpenseCategory.EDUCATION,
    ExpenseCategory.UTILITIES,
    ExpenseCategory.MEDICAL,
    ExpenseCategory.TRANSPORTATION,
    ExpenseCategory.LAUNDRY,
}

DISCRETIONARY_CATEGORIES = {
    ExpenseCategory.FOOD,
    ExpenseCategory.OUTING,
    ExpenseCategory.SHOPPING,
    ExpenseCategory.ENTERTAINMENT,
    ExpenseCategory.SUBSCRIPTION,
    ExpenseCategory.TRAVEL,
    ExpenseCategory.GYM,
    ExpenseCategory.MISCELLANEOUS,
    ExpenseCategory.OTHER,
}

# Recurring categories by default
DEFAULT_RECURRING_CATEGORIES = {
    ExpenseCategory.RENT,
    ExpenseCategory.SUBSCRIPTION,
    ExpenseCategory.EDUCATION,
    ExpenseCategory.GYM,
    ExpenseCategory.UTILITIES,
}
