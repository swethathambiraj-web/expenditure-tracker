"""
Function-based views for expense mitigation and recommendations.
"""

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from core.utils import standard_response, parse_month_or_default
from .services import analyze_expenses_for_mitigation


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def mitigation_analysis_view(request):
    """
    Get rule-based spending reduction recommendations based on actual user data.
    """
    month_param = request.query_params.get('month')
    year, month = parse_month_or_default(month_param)
    analysis = analyze_expenses_for_mitigation(request.user, year=year, month=month)

    return standard_response(
        success=True,
        message="Mitigation analysis generated successfully.",
        data=analysis,
        status_code=status.HTTP_200_OK
    )
