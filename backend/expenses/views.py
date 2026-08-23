"""
Function-based views for Expense CRUD and aggregations.
"""

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from django.db.models import Q
from datetime import date
from core.utils import standard_response, parse_date_or_default, parse_month_or_default
from core.constants import ExpenseCategory, ExpenseType, PaymentMethod
from .models import Expense
from .serializers import ExpenseSerializer
from .services import get_daily_summary, get_weekly_summary, get_monthly_summary


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def expense_list_create_view(request):
    """
    List user expenses with filtering or create a new expense.
    """
    if request.method == 'GET':
        qs = Expense.objects.filter(user=request.user)

        # Filters
        category = request.query_params.get('category')
        if category:
            qs = qs.filter(category=category.upper())

        expense_type = request.query_params.get('expense_type')
        if expense_type:
            qs = qs.filter(expense_type=expense_type.upper())

        payment_method = request.query_params.get('payment_method')
        if payment_method:
            qs = qs.filter(payment_method=payment_method.upper())

        is_recurring = request.query_params.get('is_recurring')
        if is_recurring is not None:
            qs = qs.filter(is_recurring=is_recurring.lower() in ['true', '1'])

        start_date = request.query_params.get('start_date')
        if start_date:
            try:
                qs = qs.filter(date__gte=start_date)
            except Exception:
                pass

        end_date = request.query_params.get('end_date')
        if end_date:
            try:
                qs = qs.filter(date__lte=end_date)
            except Exception:
                pass

        search = request.query_params.get('search')
        if search:
            qs = qs.filter(
                Q(description__icontains=search) |
                Q(notes__icontains=search) |
                Q(category__icontains=search)
            )

        ordering = request.query_params.get('ordering', '-date')
        if ordering in ['date', '-date', 'amount', '-amount', 'created_at', '-created_at']:
            qs = qs.order_by(ordering)

        serializer = ExpenseSerializer(qs, many=True)
        return standard_response(
            success=True,
            message="Expenses retrieved successfully.",
            data=serializer.data,
            status_code=status.HTTP_200_OK
        )

    # POST create expense
    amount = request.data.get('amount')
    category = request.data.get('category')
    description = request.data.get('description')
    date_val = request.data.get('date') or str(date.today())
    expense_type = request.data.get('expense_type') or ExpenseType.DAILY
    payment_method = request.data.get('payment_method') or PaymentMethod.CASH
    notes = request.data.get('notes') or ''
    is_recurring = request.data.get('is_recurring') or False

    payload = {
        'amount': amount,
        'category': category.upper() if category else None,
        'description': description,
        'date': date_val,
        'expense_type': expense_type.upper() if expense_type else ExpenseType.DAILY,
        'payment_method': payment_method.upper() if payment_method else PaymentMethod.CASH,
        'notes': notes,
        'is_recurring': bool(is_recurring),
    }

    serializer = ExpenseSerializer(data=payload)
    if not serializer.is_valid():
        return standard_response(
            success=False,
            message="Unable to create expense.",
            errors=serializer.errors,
            status_code=status.HTTP_400_BAD_REQUEST
        )

    expense = serializer.save(user=request.user)
    return standard_response(
        success=True,
        message="Expense created successfully.",
        data=ExpenseSerializer(expense).data,
        status_code=status.HTTP_201_CREATED
    )


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def expense_detail_view(request, pk):
    """
    Retrieve, update or delete a specific expense.
    """
    try:
        expense = Expense.objects.get(pk=pk, user=request.user)
    except Expense.DoesNotExist:
        return standard_response(
            success=False,
            message="Expense not found.",
            status_code=status.HTTP_404_NOT_FOUND
        )

    if request.method == 'GET':
        serializer = ExpenseSerializer(expense)
        return standard_response(
            success=True,
            message="Expense details retrieved.",
            data=serializer.data,
            status_code=status.HTTP_200_OK
        )

    if request.method in ['PUT', 'PATCH']:
        update_data = {}
        for field in ['amount', 'category', 'description', 'date', 'expense_type', 'payment_method', 'notes', 'is_recurring']:
            val = request.data.get(field)
            if val is not None:
                if field in ['category', 'expense_type', 'payment_method'] and isinstance(val, str):
                    val = val.upper()
                update_data[field] = val

        serializer = ExpenseSerializer(expense, data=update_data, partial=True)
        if not serializer.is_valid():
            return standard_response(
                success=False,
                message="Unable to update expense.",
                errors=serializer.errors,
                status_code=status.HTTP_400_BAD_REQUEST
            )

        updated_expense = serializer.save()
        return standard_response(
            success=True,
            message="Expense updated successfully.",
            data=ExpenseSerializer(updated_expense).data,
            status_code=status.HTTP_200_OK
        )

    if request.method == 'DELETE':
        expense.delete()
        return standard_response(
            success=True,
            message="Expense deleted successfully.",
            status_code=status.HTTP_200_OK
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def categories_list_view(request):
    """
    Get available expense categories and payment methods.
    """
    categories = [
        {'value': choice[0], 'label': choice[1]}
        for choice in ExpenseCategory.choices
    ]
    payment_methods = [
        {'value': choice[0], 'label': choice[1]}
        for choice in PaymentMethod.choices
    ]
    expense_types = [
        {'value': choice[0], 'label': choice[1]}
        for choice in ExpenseType.choices
    ]
    return standard_response(
        success=True,
        message="Categories and types retrieved.",
        data={
            'categories': categories,
            'payment_methods': payment_methods,
            'expense_types': expense_types,
        },
        status_code=status.HTTP_200_OK
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def daily_expenses_view(request):
    """
    Get daily expenses summary and category breakdown.
    """
    target_date = parse_date_or_default(request.query_params.get('date'))
    summary = get_daily_summary(request.user, target_date)
    return standard_response(
        success=True,
        message="Daily expenses retrieved.",
        data=summary,
        status_code=status.HTTP_200_OK
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def weekly_expenses_view(request):
    """
    Get weekly expenses breakdown, comparison, and day-by-day charts.
    """
    target_date = parse_date_or_default(request.query_params.get('date'))
    summary = get_weekly_summary(request.user, target_date)
    return standard_response(
        success=True,
        message="Weekly expenses retrieved.",
        data=summary,
        status_code=status.HTTP_200_OK
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def monthly_expenses_view(request):
    """
    Get monthly expenses breakdown, budget status, and recurring items.
    """
    year, month = parse_month_or_default(request.query_params.get('month'))
    summary = get_monthly_summary(request.user, year, month)
    return standard_response(
        success=True,
        message="Monthly expenses retrieved.",
        data=summary,
        status_code=status.HTTP_200_OK
    )
