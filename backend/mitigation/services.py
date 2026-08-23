"""
Rule-based mitigation algorithm for expense reduction and financial health insights.
"""

from decimal import Decimal
from django.db.models import Sum, Count
from core.utils import get_month_date_range, safe_decimal, parse_month_or_default
from core.constants import ExpenseCategory, ESSENTIAL_CATEGORIES, DISCRETIONARY_CATEGORIES
from expenses.models import Expense


# Benchmark spending allocation guidelines (% of total expenditure)
BENCHMARK_THRESHOLDS = {
    ExpenseCategory.FOOD: {'max_pct': 25.0, 'target_reduction_pct': 25.0},
    ExpenseCategory.SHOPPING: {'max_pct': 15.0, 'target_reduction_pct': 35.0},
    ExpenseCategory.ENTERTAINMENT: {'max_pct': 10.0, 'target_reduction_pct': 30.0},
    ExpenseCategory.OUTING: {'max_pct': 10.0, 'target_reduction_pct': 30.0},
    ExpenseCategory.SUBSCRIPTION: {'max_pct': 5.0, 'target_reduction_pct': 40.0},
    ExpenseCategory.TRAVEL: {'max_pct': 12.0, 'target_reduction_pct': 20.0},
    ExpenseCategory.MISCELLANEOUS: {'max_pct': 8.0, 'target_reduction_pct': 25.0},
}


def analyze_expenses_for_mitigation(user, year=None, month=None):
    """
    Analyzes actual expense data for the specified month (or current month)
    and generates tailored mitigation recommendations.
    """
    if year is None or month is None:
        year, month = parse_month_or_default(None)

    start_date, end_date = get_month_date_range(year, month)
    month_expenses = Expense.objects.filter(user=user, date__range=[start_date, end_date])

    total_spent = safe_decimal(month_expenses.aggregate(total=Sum('amount'))['total'] or Decimal('0.00'))

    # If no data for this month, check if user has historical expenses to give useful baseline
    has_month_data = total_spent > Decimal('0.00')
    if not has_month_data:
        # Fallback to recent 60 days
        all_user_expenses = Expense.objects.filter(user=user)
        if all_user_expenses.exists():
            month_expenses = all_user_expenses
            total_spent = safe_decimal(month_expenses.aggregate(total=Sum('amount'))['total'] or Decimal('0.00'))

    category_sums = {}
    category_counts = {}
    for item in month_expenses.values('category').annotate(amount=Sum('amount'), count=Count('id')):
        category_sums[item['category']] = safe_decimal(item['amount'])
        category_counts[item['category']] = item['count']

    category_map = dict(ExpenseCategory.choices)

    # Essential vs Discretionary Totals
    essential_total = Decimal('0.00')
    discretionary_total = Decimal('0.00')

    for cat_val, amt in category_sums.items():
        if cat_val in ESSENTIAL_CATEGORIES:
            essential_total += amt
        else:
            discretionary_total += amt

    essential_pct = round(float((essential_total / total_spent) * 100), 2) if total_spent > 0 else 0.0
    discretionary_pct = round(float((discretionary_total / total_spent) * 100), 2) if total_spent > 0 else 0.0

    recommendations = []
    total_potential_savings = Decimal('0.00')

    # If user has zero expenses
    if total_spent == Decimal('0.00'):
        return {
            'month': f"{year:04d}-{month:02d}",
            'total_expenditure': 0.0,
            'essential_total': 0.0,
            'essential_percentage': 0.0,
            'discretionary_total': 0.0,
            'discretionary_percentage': 0.0,
            'total_potential_savings': 0.0,
            'recommendations': [],
            'has_sufficient_data': False,
            'disclaimer': "Illustrative guidance — actual savings depend on personal lifestyle decisions."
        }

    # Food Analysis
    food_spent = category_sums.get(ExpenseCategory.FOOD, Decimal('0.00'))
    food_pct = round(float((food_spent / total_spent) * 100), 2)
    if food_spent > Decimal('0.00') and (food_pct > 20.0 or food_spent > Decimal('4000.00')):
        potential = safe_decimal(food_spent * Decimal('0.25'))
        suggested_target = safe_decimal(food_spent - potential)
        total_potential_savings += potential
        recommendations.append({
            'category': ExpenseCategory.FOOD,
            'category_display': category_map.get(ExpenseCategory.FOOD, 'Food'),
            'current_spending': float(food_spent),
            'percentage_of_total': food_pct,
            'suggested_target': float(suggested_target),
            'potential_monthly_saving': float(potential),
            'priority': 'HIGH' if food_pct > 30.0 else 'MEDIUM',
            'explanation': f"You spent ₹{food_spent:,.2f} on Food this month, accounting for {food_pct}% of total spending.",
            'action': "Consider preparing meals at home more frequently and capping dining out / food delivery orders to 2-3 times per week."
        })

    # Subscriptions Analysis
    sub_spent = category_sums.get(ExpenseCategory.SUBSCRIPTION, Decimal('0.00'))
    sub_count = category_counts.get(ExpenseCategory.SUBSCRIPTION, 0)
    sub_pct = round(float((sub_spent / total_spent) * 100), 2)
    if sub_spent > Decimal('500.00') or sub_count >= 2:
        potential = safe_decimal(sub_spent * Decimal('0.35'))
        suggested_target = safe_decimal(sub_spent - potential)
        total_potential_savings += potential
        recommendations.append({
            'category': ExpenseCategory.SUBSCRIPTION,
            'category_display': category_map.get(ExpenseCategory.SUBSCRIPTION, 'Subscriptions'),
            'current_spending': float(sub_spent),
            'percentage_of_total': sub_pct,
            'suggested_target': float(suggested_target),
            'potential_monthly_saving': float(potential),
            'priority': 'MEDIUM',
            'explanation': f"You currently spend ₹{sub_spent:,.2f} across {sub_count} recurring subscription(s).",
            'action': "Review unused streaming or digital subscriptions, pause active services you rarely use, or share family tier plans."
        })

    # Shopping Analysis
    shop_spent = category_sums.get(ExpenseCategory.SHOPPING, Decimal('0.00'))
    shop_pct = round(float((shop_spent / total_spent) * 100), 2)
    if shop_spent > Decimal('0.00') and (shop_pct > 15.0 or shop_spent > Decimal('3000.00')):
        potential = safe_decimal(shop_spent * Decimal('0.30'))
        suggested_target = safe_decimal(shop_spent - potential)
        total_potential_savings += potential
        recommendations.append({
            'category': ExpenseCategory.SHOPPING,
            'category_display': category_map.get(ExpenseCategory.SHOPPING, 'Shopping'),
            'current_spending': float(shop_spent),
            'percentage_of_total': shop_pct,
            'suggested_target': float(suggested_target),
            'potential_monthly_saving': float(potential),
            'priority': 'HIGH' if shop_pct > 25.0 else 'MEDIUM',
            'explanation': f"Shopping comprises {shop_pct}% (₹{shop_spent:,.2f}) of your monthly outlays.",
            'action': "Apply the 48-hour rule for non-essential purchases and maintain a prioritized wish list."
        })

    # Entertainment & Outing Analysis
    ent_spent = category_sums.get(ExpenseCategory.ENTERTAINMENT, Decimal('0.00'))
    out_spent = category_sums.get(ExpenseCategory.OUTING, Decimal('0.00'))
    leisure_spent = ent_spent + out_spent
    leisure_pct = round(float((leisure_spent / total_spent) * 100), 2)
    if leisure_spent > Decimal('0.00') and (leisure_pct > 12.0 or leisure_spent > Decimal('2500.00')):
        potential = safe_decimal(leisure_spent * Decimal('0.30'))
        suggested_target = safe_decimal(leisure_spent - potential)
        total_potential_savings += potential
        recommendations.append({
            'category': ExpenseCategory.ENTERTAINMENT,
            'category_display': 'Entertainment & Outings',
            'current_spending': float(leisure_spent),
            'percentage_of_total': leisure_pct,
            'suggested_target': float(suggested_target),
            'potential_monthly_saving': float(potential),
            'priority': 'MEDIUM',
            'explanation': f"Entertainment and leisure activities took ₹{leisure_spent:,.2f} ({leisure_pct}% of total spending).",
            'action': "Establish a fixed weekend recreation budget and explore free community activities."
        })

    # Travel / Transportation Non-essential
    travel_spent = category_sums.get(ExpenseCategory.TRAVEL, Decimal('0.00'))
    travel_pct = round(float((travel_spent / total_spent) * 100), 2)
    if travel_spent > Decimal('2000.00') and travel_pct > 15.0:
        potential = safe_decimal(travel_spent * Decimal('0.20'))
        suggested_target = safe_decimal(travel_spent - potential)
        total_potential_savings += potential
        recommendations.append({
            'category': ExpenseCategory.TRAVEL,
            'category_display': category_map.get(ExpenseCategory.TRAVEL, 'Travel'),
            'current_spending': float(travel_spent),
            'percentage_of_total': travel_pct,
            'suggested_target': float(suggested_target),
            'potential_monthly_saving': float(potential),
            'priority': 'LOW',
            'explanation': f"Travel expenditure represents {travel_pct}% (₹{travel_spent:,.2f}) of your monthly spend.",
            'action': "Plan bookings well in advance and evaluate shared transport or pass options."
        })

    # Miscellaneous Analysis
    misc_spent = category_sums.get(ExpenseCategory.MISCELLANEOUS, Decimal('0.00'))
    misc_pct = round(float((misc_spent / total_spent) * 100), 2)
    if misc_spent > Decimal('1000.00') and misc_pct > 10.0:
        potential = safe_decimal(misc_spent * Decimal('0.30'))
        suggested_target = safe_decimal(misc_spent - potential)
        total_potential_savings += potential
        recommendations.append({
            'category': ExpenseCategory.MISCELLANEOUS,
            'category_display': category_map.get(ExpenseCategory.MISCELLANEOUS, 'Miscellaneous'),
            'current_spending': float(misc_spent),
            'percentage_of_total': misc_pct,
            'suggested_target': float(suggested_target),
            'potential_monthly_saving': float(potential),
            'priority': 'LOW',
            'explanation': f"Uncategorized / miscellaneous spending was ₹{misc_spent:,.2f} ({misc_pct}%).",
            'action': "Tag everyday expenses under specific categories to identify and curb minor budget leaks."
        })

    return {
        'month': f"{year:04d}-{month:02d}",
        'total_expenditure': float(total_spent),
        'essential_total': float(essential_total),
        'essential_percentage': essential_pct,
        'discretionary_total': float(discretionary_total),
        'discretionary_percentage': discretionary_pct,
        'total_potential_savings': float(total_potential_savings),
        'recommendations': recommendations,
        'has_sufficient_data': True,
        'disclaimer': "Illustrative guidance — actual savings depend on personal lifestyle decisions."
    }
