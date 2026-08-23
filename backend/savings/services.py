"""
Services for calculating savings rates, savings goals progress, and investment projections.
"""

from decimal import Decimal
from django.db.models import Sum
from core.utils import get_month_date_range, safe_decimal, parse_month_or_default
from core.constants import ESSENTIAL_CATEGORIES, DISCRETIONARY_CATEGORIES
from expenses.models import Expense
from .models import MonthlyFinance, SavingsGoal


def get_user_income_and_budget(user, year, month):
    """
    Get user income and budget for a specific month, falling back to profile defaults.
    """
    month_str = f"{year:04d}-{month:02d}"
    mf = MonthlyFinance.objects.filter(user=user, month=month_str).first()

    default_income = Decimal('30000.00')
    default_budget = Decimal('25000.00')

    if hasattr(user, 'profile'):
        if user.profile.default_monthly_income:
            default_income = safe_decimal(user.profile.default_monthly_income)
        if user.profile.default_monthly_budget:
            default_budget = safe_decimal(user.profile.default_monthly_budget)

    if mf:
        income = safe_decimal(mf.income) if mf.income is not None else default_income
        budget = safe_decimal(mf.budget) if mf.budget is not None else default_budget
    else:
        income = default_income
        budget = default_budget

    return income, budget


def calculate_savings_summary(user, year=None, month=None):
    """
    Calculate savings, savings rate, discretionary savings opportunities, and goal progress.
    """
    if year is None or month is None:
        year, month = parse_month_or_default(None)

    income, budget = get_user_income_and_budget(user, year, month)
    start_date, end_date = get_month_date_range(year, month)

    month_expenses = Expense.objects.filter(user=user, date__range=[start_date, end_date])
    total_spent = safe_decimal(month_expenses.aggregate(total=Sum('amount'))['total'] or Decimal('0.00'))

    # Savings = Income - Expenses (Formula per Section 22)
    current_savings = safe_decimal(income - total_spent)

    # Savings Rate = (Savings / Income) * 100
    if income > Decimal('0.00'):
        savings_rate = round(float((current_savings / income) * 100), 2)
    else:
        savings_rate = 0.0

    # Essential vs Discretionary
    essential_spent = Decimal('0.00')
    discretionary_spent = Decimal('0.00')
    discretionary_breakdown = {}

    for item in month_expenses.values('category').annotate(amount=Sum('amount')):
        cat = item['category']
        amt = safe_decimal(item['amount'])
        if cat in ESSENTIAL_CATEGORIES:
            essential_spent += amt
        else:
            discretionary_spent += amt
            discretionary_breakdown[cat] = amt

    # Actionable savings boost recommendations (Section 24)
    potential_boost_items = []
    total_potential_boost = Decimal('0.00')

    for cat, amt in discretionary_breakdown.items():
        if amt > Decimal('0.00'):
            # Estimate 20-35% potential trim
            saving_opportunity = safe_decimal(amt * Decimal('0.25'))
            if saving_opportunity >= Decimal('100.00'):
                potential_boost_items.append({
                    'category': cat,
                    'current_spend': float(amt),
                    'potential_savings': float(saving_opportunity),
                })
                total_potential_boost += saving_opportunity

    projected_savings_with_boost = current_savings + total_potential_boost
    projected_savings_rate = round(float((projected_savings_with_boost / income) * 100), 2) if income > 0 else 0.0

    # Savings Goals overview
    goals = SavingsGoal.objects.filter(user=user)
    goals_total_target = safe_decimal(goals.aggregate(t=Sum('target_amount'))['t'] or Decimal('0.00'))
    goals_total_current = safe_decimal(goals.aggregate(c=Sum('current_amount'))['c'] or Decimal('0.00'))
    goals_progress = round(float((goals_total_current / goals_total_target) * 100), 2) if goals_total_target > 0 else 0.0

    currency_symbol = '₹'
    if hasattr(user, 'profile') and user.profile.currency_symbol:
        currency_symbol = user.profile.currency_symbol

    return {
        'month': f"{year:04d}-{month:02d}",
        'currency_symbol': currency_symbol,
        'monthly_income': float(income),
        'monthly_expenses': float(total_spent),
        'monthly_budget': float(budget),
        'current_savings': float(current_savings),
        'savings_rate_percentage': savings_rate,
        'essential_expenses': float(essential_spent),
        'discretionary_expenses': float(discretionary_spent),
        'potential_additional_savings': float(total_potential_boost),
        'projected_monthly_savings': float(projected_savings_with_boost),
        'projected_savings_rate': projected_savings_rate,
        'potential_boost_recommendations': potential_boost_items,
        'total_goals_target': float(goals_total_target),
        'total_goals_saved': float(goals_total_current),
        'overall_goals_progress_percentage': goals_progress,
    }


def calculate_investment_projections(initial_investment, monthly_contribution, annual_return_rate, duration_years):
    """
    Computes compound growth, Rule of 72 estimate, and year-by-year projections.
    """
    initial_p = float(initial_investment or 0.0)
    monthly_c = float(monthly_contribution or 0.0)
    rate_pct = float(annual_return_rate or 0.0)
    years = int(duration_years or 1)

    r_monthly = (rate_pct / 100.0) / 12.0
    total_months = years * 12

    # Future Value calculation
    if r_monthly > 0:
        fv_initial = initial_p * ((1.0 + r_monthly) ** total_months)
        fv_monthly = monthly_c * (((1.0 + r_monthly) ** total_months - 1.0) / r_monthly)
    else:
        fv_initial = initial_p
        fv_monthly = monthly_c * total_months

    total_future_value = fv_initial + fv_monthly
    total_principal_invested = initial_p + (monthly_c * total_months)
    total_estimated_returns = max(0.0, total_future_value - total_principal_invested)

    # Rule of 72 doubling estimate (Section 25)
    doubling_years = round(72.0 / rate_pct, 1) if rate_pct > 0 else None

    # Year by year progression table
    yearly_progression = []
    running_p = initial_p
    running_total = initial_p

    for yr in range(1, years + 1):
        months_in_yr = yr * 12
        if r_monthly > 0:
            yr_fv_init = initial_p * ((1.0 + r_monthly) ** months_in_yr)
            yr_fv_m = monthly_c * (((1.0 + r_monthly) ** months_in_yr - 1.0) / r_monthly)
        else:
            yr_fv_init = initial_p
            yr_fv_m = monthly_c * months_in_yr

        yr_total_value = yr_fv_init + yr_fv_m
        yr_invested = initial_p + (monthly_c * months_in_yr)
        yr_returns = max(0.0, yr_total_value - yr_invested)

        yearly_progression.append({
            'year': yr,
            'total_invested': round(yr_invested, 2),
            'estimated_returns': round(yr_returns, 2),
            'future_value': round(yr_total_value, 2),
        })

    return {
        'initial_investment': initial_p,
        'monthly_contribution': monthly_c,
        'annual_return_rate': rate_pct,
        'duration_years': years,
        'total_principal_invested': round(total_principal_invested, 2),
        'estimated_returns': round(total_estimated_returns, 2),
        'estimated_future_value': round(total_future_value, 2),
        'rule_of_72_doubling_years': doubling_years,
        'rule_of_72_explanation': (
            f"Based on the Rule of 72 (72 / {rate_pct}%), an investment at {rate_pct}% annual return "
            f"is estimated to double approximately every {doubling_years} years."
            if doubling_years else "N/A"
        ),
        'yearly_progression': yearly_progression,
        'disclaimer': "Illustrative estimate — actual returns may vary. Historical performance does not guarantee future results."
    }
