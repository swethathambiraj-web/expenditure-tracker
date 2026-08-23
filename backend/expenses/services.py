"""
Business logic and backend aggregation services for expenses.
"""

from datetime import date, timedelta
from decimal import Decimal
from django.db.models import Sum, Count
from core.utils import (
    get_month_date_range,
    get_previous_month_range,
    get_week_date_range,
    get_previous_week_date_range,
    safe_decimal
)
from core.constants import ExpenseCategory
from .models import Expense
from .serializers import ExpenseSerializer


def get_user_budget(user, year, month):
    """
    Get user's monthly budget for the given month, defaulting to profile budget.
    """
    # Check if a custom MonthlyFinance record exists
    try:
        from savings.models import MonthlyFinance
        month_str = f"{year:04d}-{month:02d}"
        mf = MonthlyFinance.objects.filter(user=user, month=month_str).first()
        if mf and mf.budget is not None:
            return safe_decimal(mf.budget)
    except Exception:
        pass

    if hasattr(user, 'profile') and user.profile.default_monthly_budget:
        return safe_decimal(user.profile.default_monthly_budget)
    return Decimal('25000.00')


def get_daily_summary(user, target_date):
    """
    Calculate daily spending summary, category breakdown, and transactions.
    """
    expenses = Expense.objects.filter(user=user, date=target_date)
    total_spent = expenses.aggregate(total=Sum('amount'))['total'] or Decimal('0.00')
    total_spent = safe_decimal(total_spent)

    # Category breakdown for the day
    category_qs = expenses.values('category').annotate(
        amount=Sum('amount'),
        count=Count('id')
    ).order_by('-amount')

    category_map = dict(ExpenseCategory.choices)
    category_breakdown = []
    for item in category_qs:
        cat_amount = safe_decimal(item['amount'])
        pct = round(float((cat_amount / total_spent) * 100), 2) if total_spent > 0 else 0.0
        category_breakdown.append({
            'category': item['category'],
            'category_display': category_map.get(item['category'], item['category']),
            'amount': float(cat_amount),
            'percentage': pct,
            'count': item['count'],
        })

    serialized_expenses = ExpenseSerializer(expenses, many=True).data

    return {
        'date': target_date.strftime("%Y-%m-%d"),
        'total_spent': float(total_spent),
        'expense_count': expenses.count(),
        'category_breakdown': category_breakdown,
        'expenses': serialized_expenses,
    }


def get_weekly_summary(user, target_date):
    """
    Calculate weekly spending, comparison with previous week, daily breakdown Mon-Sun.
    """
    start_date, end_date = get_week_date_range(target_date)
    prev_start, prev_end = get_previous_week_date_range(target_date)

    current_week_qs = Expense.objects.filter(user=user, date__range=[start_date, end_date])
    prev_week_qs = Expense.objects.filter(user=user, date__range=[prev_start, prev_end])

    total_spent = safe_decimal(current_week_qs.aggregate(total=Sum('amount'))['total'] or Decimal('0.00'))
    prev_spent = safe_decimal(prev_week_qs.aggregate(total=Sum('amount'))['total'] or Decimal('0.00'))

    diff = total_spent - prev_spent
    if prev_spent > Decimal('0.00'):
        pct_change = round(float(((total_spent - prev_spent) / prev_spent) * 100), 2)
    else:
        pct_change = 100.0 if total_spent > 0 else 0.0

    # Daily breakdown Mon to Sun
    day_labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    daily_breakdown = []
    for i in range(7):
        current_day = start_date + timedelta(days=i)
        day_total = current_week_qs.filter(date=current_day).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')
        daily_breakdown.append({
            'day': day_labels[i],
            'date': current_day.strftime("%Y-%m-%d"),
            'amount': float(safe_decimal(day_total)),
        })

    # Category breakdown for the week
    category_qs = current_week_qs.values('category').annotate(
        amount=Sum('amount'),
        count=Count('id')
    ).order_by('-amount')

    category_map = dict(ExpenseCategory.choices)
    category_breakdown = []
    for item in category_qs:
        cat_amount = safe_decimal(item['amount'])
        pct = round(float((cat_amount / total_spent) * 100), 2) if total_spent > 0 else 0.0
        category_breakdown.append({
            'category': item['category'],
            'category_display': category_map.get(item['category'], item['category']),
            'amount': float(cat_amount),
            'percentage': pct,
            'count': item['count'],
        })

    return {
        'start_date': start_date.strftime("%Y-%m-%d"),
        'end_date': end_date.strftime("%Y-%m-%d"),
        'total_spent': float(total_spent),
        'previous_week_spent': float(prev_spent),
        'difference': float(diff),
        'percentage_change': pct_change,
        'trend': 'INCREASED' if diff > 0 else ('DECREASED' if diff < 0 else 'UNCHANGED'),
        'daily_breakdown': daily_breakdown,
        'category_breakdown': category_breakdown,
    }


def get_monthly_summary(user, year, month):
    """
    Calculate monthly spending, budget utilization, category distribution,
    comparison with previous month, and recurring expenses.
    """
    start_date, end_date = get_month_date_range(year, month)
    prev_start, prev_end, prev_year, prev_month = get_previous_month_range(year, month)

    month_qs = Expense.objects.filter(user=user, date__range=[start_date, end_date])
    prev_month_qs = Expense.objects.filter(user=user, date__range=[prev_start, prev_end])

    total_spent = safe_decimal(month_qs.aggregate(total=Sum('amount'))['total'] or Decimal('0.00'))
    prev_spent = safe_decimal(prev_month_qs.aggregate(total=Sum('amount'))['total'] or Decimal('0.00'))

    budget = get_user_budget(user, year, month)
    remaining_budget = safe_decimal(budget - total_spent)
    budget_used_pct = round(float((total_spent / budget) * 100), 2) if budget > 0 else 0.0

    diff = total_spent - prev_spent
    if prev_spent > Decimal('0.00'):
        pct_change = round(float(((total_spent - prev_spent) / prev_spent) * 100), 2)
    else:
        pct_change = 100.0 if total_spent > 0 else 0.0

    # Category breakdown
    category_qs = month_qs.values('category').annotate(
        amount=Sum('amount'),
        count=Count('id')
    ).order_by('-amount')

    category_map = dict(ExpenseCategory.choices)
    category_breakdown = []
    for item in category_qs:
        cat_amount = safe_decimal(item['amount'])
        pct = round(float((cat_amount / total_spent) * 100), 2) if total_spent > 0 else 0.0
        category_breakdown.append({
            'category': item['category'],
            'category_display': category_map.get(item['category'], item['category']),
            'amount': float(cat_amount),
            'percentage': pct,
            'count': item['count'],
        })

    # Recurring expenses
    recurring_qs = month_qs.filter(is_recurring=True).order_by('-amount')
    recurring_total = safe_decimal(recurring_qs.aggregate(total=Sum('amount'))['total'] or Decimal('0.00'))
    serialized_recurring = ExpenseSerializer(recurring_qs, many=True).data

    import calendar
    return {
        'year': year,
        'month': month,
        'month_name': calendar.month_name[month],
        'month_string': f"{year:04d}-{month:02d}",
        'total_spent': float(total_spent),
        'monthly_budget': float(budget),
        'remaining_budget': float(remaining_budget),
        'budget_used_percentage': budget_used_pct,
        'is_over_budget': total_spent > budget,
        'previous_month_spent': float(prev_spent),
        'difference': float(diff),
        'percentage_change': pct_change,
        'trend': 'INCREASED' if diff > 0 else ('DECREASED' if diff < 0 else 'UNCHANGED'),
        'category_breakdown': category_breakdown,
        'recurring_total': float(recurring_total),
        'recurring_expenses': serialized_recurring,
    }


def get_dashboard_summary(user):
    """
    Aggregates today, weekly, and monthly stats along with charts and recent items.
    """
    today = date.today()
    daily = get_daily_summary(user, today)
    weekly = get_weekly_summary(user, today)
    monthly = get_monthly_summary(user, today.year, today.month)

    # Recent 10 expenses
    recent_qs = Expense.objects.filter(user=user).order_by('-date', '-created_at')[:10]
    recent_expenses = ExpenseSerializer(recent_qs, many=True).data

    currency_symbol = '₹'
    if hasattr(user, 'profile') and user.profile.currency_symbol:
        currency_symbol = user.profile.currency_symbol

    return {
        'currency_symbol': currency_symbol,
        'today_spending': daily['total_spent'],
        'weekly_spending': weekly['total_spent'],
        'monthly_spending': monthly['total_spent'],
        'monthly_budget': monthly['monthly_budget'],
        'remaining_budget': monthly['remaining_budget'],
        'budget_used_percentage': monthly['budget_used_percentage'],
        'is_over_budget': monthly['is_over_budget'],
        'weekly_chart': weekly['daily_breakdown'],
        'monthly_category_distribution': monthly['category_breakdown'],
        'recent_expenses': recent_expenses,
    }
