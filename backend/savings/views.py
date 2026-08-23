"""
Function-based views for Savings, Goals, and Investment calculators.
"""

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework import status
from core.utils import standard_response, parse_month_or_default
from .models import MonthlyFinance, SavingsGoal
from .serializers import MonthlyFinanceSerializer, SavingsGoalSerializer
from .services import calculate_savings_summary, calculate_investment_projections


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def savings_summary_view(request):
    """
    Get savings summary, savings rate, and discretionary savings recommendations.
    """
    month_param = request.query_params.get('month')
    year, month = parse_month_or_default(month_param)
    summary = calculate_savings_summary(request.user, year=year, month=month)

    return standard_response(
        success=True,
        message="Savings summary retrieved successfully.",
        data=summary,
        status_code=status.HTTP_200_OK
    )


@api_view(['GET', 'POST', 'PUT'])
@permission_classes([IsAuthenticated])
def monthly_finance_view(request):
    """
    Get, create, or update the income and budget for a specific month.
    """
    if request.method == 'GET':
        month_param = request.query_params.get('month')
        year, month = parse_month_or_default(month_param)
        month_str = f"{year:04d}-{month:02d}"

        mf = MonthlyFinance.objects.filter(user=request.user, month=month_str).first()
        if not mf:
            # Fallback to user profile defaults
            default_income = str(request.user.profile.default_monthly_income)
            default_budget = str(request.user.profile.default_monthly_budget)
            return standard_response(
                success=True,
                message="Monthly finance settings retrieved (defaults applied).",
                data={
                    'month': month_str,
                    'income': default_income,
                    'budget': default_budget,
                    'is_custom': False,
                },
                status_code=status.HTTP_200_OK
            )

        return standard_response(
            success=True,
            message="Monthly finance settings retrieved.",
            data=MonthlyFinanceSerializer(mf).data,
            status_code=status.HTTP_200_OK
        )

    # POST or PUT
    month_str = request.data.get('month')
    income = request.data.get('income')
    budget = request.data.get('budget')
    notes = request.data.get('notes', '')

    if not month_str:
        year, month = parse_month_or_default(None)
        month_str = f"{year:04d}-{month:02d}"

    mf, _ = MonthlyFinance.objects.get_or_create(
        user=request.user,
        month=month_str,
        defaults={'income': income or 30000.00, 'budget': budget or 25000.00, 'notes': notes}
    )

    update_payload = {}
    if income is not None:
        update_payload['income'] = income
    if budget is not None:
        update_payload['budget'] = budget
    if notes is not None:
        update_payload['notes'] = notes

    serializer = MonthlyFinanceSerializer(mf, data=update_payload, partial=True)
    if not serializer.is_valid():
        return standard_response(
            success=False,
            message="Invalid income or budget data.",
            errors=serializer.errors,
            status_code=status.HTTP_400_BAD_REQUEST
        )

    saved_mf = serializer.save()
    return standard_response(
        success=True,
        message="Monthly finance settings updated successfully.",
        data=MonthlyFinanceSerializer(saved_mf).data,
        status_code=status.HTTP_200_OK
    )


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def savings_goals_list_create_view(request):
    """
    List user savings goals or create a new goal.
    """
    if request.method == 'GET':
        goals = SavingsGoal.objects.filter(user=request.user)
        serializer = SavingsGoalSerializer(goals, many=True)
        return standard_response(
            success=True,
            message="Savings goals retrieved.",
            data=serializer.data,
            status_code=status.HTTP_200_OK
        )

    # POST create goal
    name = request.data.get('name')
    target_amount = request.data.get('target_amount')
    current_amount = request.data.get('current_amount', 0.0)
    target_date = request.data.get('target_date')

    payload = {
        'name': name,
        'target_amount': target_amount,
        'current_amount': current_amount,
        'target_date': target_date or None,
    }

    serializer = SavingsGoalSerializer(data=payload)
    if not serializer.is_valid():
        return standard_response(
            success=False,
            message="Unable to create savings goal.",
            errors=serializer.errors,
            status_code=status.HTTP_400_BAD_REQUEST
        )

    goal = serializer.save(user=request.user)
    return standard_response(
        success=True,
        message="Savings goal created successfully.",
        data=SavingsGoalSerializer(goal).data,
        status_code=status.HTTP_201_CREATED
    )


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def savings_goal_detail_view(request, pk):
    """
    Retrieve, update or delete a specific savings goal.
    """
    try:
        goal = SavingsGoal.objects.get(pk=pk, user=request.user)
    except SavingsGoal.DoesNotExist:
        return standard_response(
            success=False,
            message="Savings goal not found.",
            status_code=status.HTTP_404_NOT_FOUND
        )

    if request.method == 'GET':
        serializer = SavingsGoalSerializer(goal)
        return standard_response(
            success=True,
            message="Savings goal details retrieved.",
            data=serializer.data,
            status_code=status.HTTP_200_OK
        )

    if request.method in ['PUT', 'PATCH']:
        update_data = {}
        for field in ['name', 'target_amount', 'current_amount', 'target_date', 'is_completed']:
            val = request.data.get(field)
            if val is not None:
                update_data[field] = val

        # Auto-complete flag if current meets target
        cur_amt = float(update_data.get('current_amount', goal.current_amount))
        tgt_amt = float(update_data.get('target_amount', goal.target_amount))
        if tgt_amt > 0 and cur_amt >= tgt_amt and 'is_completed' not in update_data:
            update_data['is_completed'] = True

        serializer = SavingsGoalSerializer(goal, data=update_data, partial=True)
        if not serializer.is_valid():
            return standard_response(
                success=False,
                message="Unable to update savings goal.",
                errors=serializer.errors,
                status_code=status.HTTP_400_BAD_REQUEST
            )

        updated_goal = serializer.save()
        return standard_response(
            success=True,
            message="Savings goal updated successfully.",
            data=SavingsGoalSerializer(updated_goal).data,
            status_code=status.HTTP_200_OK
        )

    if request.method == 'DELETE':
        goal.delete()
        return standard_response(
            success=True,
            message="Savings goal deleted successfully.",
            status_code=status.HTTP_200_OK
        )


@api_view(['POST'])
@permission_classes([AllowAny])
def investment_calculator_view(request):
    """
    Calculate compound interest growth, Rule of 72 doubling period, and yearly breakdown.
    """
    initial_investment = request.data.get('initial_investment', 0.0)
    monthly_contribution = request.data.get('monthly_contribution', 0.0)
    annual_return_rate = request.data.get('annual_return_rate', 10.0)
    duration_years = request.data.get('duration_years', 5)

    try:
        initial_p = float(initial_investment or 0.0)
        monthly_c = float(monthly_contribution or 0.0)
        rate_pct = float(annual_return_rate or 0.0)
        years = int(duration_years or 1)

        if initial_p < 0 or monthly_c < 0 or rate_pct < 0 or years <= 0 or years > 50:
            return standard_response(
                success=False,
                message="Please provide valid non-negative investment numbers with duration between 1 and 50 years.",
                status_code=status.HTTP_400_BAD_REQUEST
            )
    except (ValueError, TypeError):
        return standard_response(
            success=False,
            message="Invalid numeric inputs provided for calculation.",
            status_code=status.HTTP_400_BAD_REQUEST
        )

    result = calculate_investment_projections(initial_p, monthly_c, rate_pct, years)
    return standard_response(
        success=True,
        message="Investment growth calculated successfully.",
        data=result,
        status_code=status.HTTP_200_OK
    )
