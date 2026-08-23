"""
Core utilities and standard response formatters.
"""

from datetime import datetime, date, timedelta
from decimal import Decimal, InvalidOperation
from rest_framework.response import Response
from rest_framework import status
import calendar


def standard_response(success=True, message="", data=None, errors=None, status_code=status.HTTP_200_OK):
    """
    Standard API response formatter according to Section 35 of GEMINI.md.
    """
    payload = {
        "success": success,
        "message": message,
    }
    if data is not None:
        payload["data"] = data
    if errors is not None:
        payload["errors"] = errors
    return Response(payload, status=status_code)


def parse_date_or_default(date_str, default=None):
    """
    Safely parse YYYY-MM-DD string to date object.
    """
    if not date_str:
        return default or date.today()
    try:
        return datetime.strptime(str(date_str).strip(), "%Y-%m-%d").date()
    except (ValueError, TypeError):
        return default or date.today()


def parse_month_or_default(month_str, default=None):
    """
    Safely parse YYYY-MM or YYYY-MM-DD string to (year, month).
    """
    if not month_str:
        today = default or date.today()
        return today.year, today.month
    try:
        parts = str(month_str).strip().split("-")
        year = int(parts[0])
        month = int(parts[1])
        if 1 <= month <= 12 and 1900 <= year <= 2100:
            return year, month
    except (ValueError, IndexError, TypeError):
        pass
    today = default or date.today()
    return today.year, today.month


def get_month_date_range(year, month):
    """
    Returns (start_date, end_date) for a given year and month.
    """
    _, last_day = calendar.monthrange(year, month)
    start_date = date(year, month, 1)
    end_date = date(year, month, last_day)
    return start_date, end_date


def get_previous_month_range(year, month):
    """
    Returns (prev_start_date, prev_end_date, prev_year, prev_month).
    """
    if month == 1:
        prev_year = year - 1
        prev_month = 12
    else:
        prev_year = year
        prev_month = month - 1
    start_date, end_date = get_month_date_range(prev_year, prev_month)
    return start_date, end_date, prev_year, prev_month


def get_week_date_range(target_date):
    """
    Returns (monday_date, sunday_date) for the ISO week of target_date.
    """
    # weekday: 0 = Monday, 6 = Sunday
    monday = target_date - timedelta(days=target_date.weekday())
    sunday = monday + timedelta(days=6)
    return monday, sunday


def get_previous_week_date_range(target_date):
    """
    Returns (prev_monday_date, prev_sunday_date) for the week preceding target_date.
    """
    monday, _ = get_week_date_range(target_date)
    prev_sunday = monday - timedelta(days=1)
    prev_monday = prev_sunday - timedelta(days=6)
    return prev_monday, prev_sunday


def safe_decimal(value, default=Decimal('0.00')):
    """
    Converts a value safely to Decimal rounded to 2 decimal places.
    """
    if value is None:
        return default
    try:
        d = Decimal(str(value))
        return d.quantize(Decimal('0.01'))
    except (InvalidOperation, TypeError, ValueError):
        return default
