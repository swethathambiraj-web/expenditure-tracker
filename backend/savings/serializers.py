"""
Serializers for MonthlyFinance and SavingsGoal.
"""

from rest_framework import serializers
from decimal import Decimal
from .models import MonthlyFinance, SavingsGoal


class MonthlyFinanceSerializer(serializers.ModelSerializer):
    class Meta:
        model = MonthlyFinance
        fields = [
            'id',
            'month',
            'income',
            'budget',
            'notes',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate_income(self, value):
        if value < Decimal('0.00'):
            raise serializers.ValidationError("Income cannot be negative.")
        return value

    def validate_budget(self, value):
        if value < Decimal('0.00'):
            raise serializers.ValidationError("Budget cannot be negative.")
        return value


class SavingsGoalSerializer(serializers.ModelSerializer):
    progress_percentage = serializers.SerializerMethodField()
    remaining_amount = serializers.SerializerMethodField()

    class Meta:
        model = SavingsGoal
        fields = [
            'id',
            'name',
            'target_amount',
            'current_amount',
            'target_date',
            'is_completed',
            'progress_percentage',
            'remaining_amount',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_progress_percentage(self, obj):
        if obj.target_amount <= Decimal('0.00'):
            return 0.0
        pct = float((obj.current_amount / obj.target_amount) * 100)
        return min(100.0, round(pct, 2))

    def get_remaining_amount(self, obj):
        rem = obj.target_amount - obj.current_amount
        return float(max(Decimal('0.00'), rem))

    def validate_target_amount(self, value):
        if value <= Decimal('0.00'):
            raise serializers.ValidationError("Target amount must be greater than zero.")
        return value

    def validate_current_amount(self, value):
        if value < Decimal('0.00'):
            raise serializers.ValidationError("Current amount cannot be negative.")
        return value
