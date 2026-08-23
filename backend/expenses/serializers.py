"""
Serializers for Expense operations.
"""

from rest_framework import serializers
from decimal import Decimal
from .models import Expense
from core.constants import ExpenseCategory, ExpenseType, PaymentMethod


class ExpenseSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    expense_type_display = serializers.CharField(source='get_expense_type_display', read_only=True)
    payment_method_display = serializers.CharField(source='get_payment_method_display', read_only=True)

    class Meta:
        model = Expense
        fields = [
            'id',
            'amount',
            'category',
            'category_display',
            'description',
            'date',
            'expense_type',
            'expense_type_display',
            'payment_method',
            'payment_method_display',
            'notes',
            'is_recurring',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate_amount(self, value):
        if value <= Decimal('0.00'):
            raise serializers.ValidationError("Expense amount must be greater than zero.")
        return value

    def validate_category(self, value):
        valid_choices = [c[0] for c in ExpenseCategory.choices]
        if value not in valid_choices:
            raise serializers.ValidationError(f"Invalid category. Must be one of {valid_choices}")
        return value
