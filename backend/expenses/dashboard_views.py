"""
Function-based views for the Dashboard summary.
"""

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from core.utils import standard_response
from .services import get_dashboard_summary


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_view(request):
    """
    Get aggregated dashboard summary, weekly charts, monthly distribution, and recent expenses.
    """
    summary = get_dashboard_summary(request.user)
    return standard_response(
        success=True,
        message="Dashboard data retrieved successfully.",
        data=summary,
        status_code=status.HTTP_200_OK
    )
