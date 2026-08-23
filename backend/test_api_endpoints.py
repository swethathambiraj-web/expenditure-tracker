"""
Comprehensive verification script for all Expenditure Tracker REST API endpoints.
"""

import os
import django
import json

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from rest_framework.test import APIClient
from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token


def run_api_checks():
    client = APIClient()
    user = User.objects.get(username='demouser')
    token = Token.objects.get(user=user)
    client.credentials(HTTP_AUTHORIZATION=f'Token {token.key}')

    print("\n=================== API ENDPOINTS VERIFICATION ===================")

    # 1. Dashboard
    res = client.get('/api/dashboard/')
    print(f"\n[1] GET /api/dashboard/ -> HTTP {res.status_code}")
    print(json.dumps(res.data, indent=2))

    # 2. Daily Expenses
    res = client.get('/api/expenses/daily/')
    print(f"\n[2] GET /api/expenses/daily/ -> HTTP {res.status_code}")
    print(json.dumps(res.data, indent=2))

    # 3. Weekly Expenses
    res = client.get('/api/expenses/weekly/')
    print(f"\n[3] GET /api/expenses/weekly/ -> HTTP {res.status_code}")
    print(json.dumps(res.data, indent=2))

    # 4. Monthly Expenses
    res = client.get('/api/expenses/monthly/')
    print(f"\n[4] GET /api/expenses/monthly/ -> HTTP {res.status_code}")
    print(json.dumps(res.data, indent=2))

    # 5. Mitigation Recommendations
    res = client.get('/api/mitigation/')
    print(f"\n[5] GET /api/mitigation/ -> HTTP {res.status_code}")
    print(json.dumps(res.data, indent=2))

    # 6. Savings Summary & Potential Boost
    res = client.get('/api/savings/')
    print(f"\n[6] GET /api/savings/ -> HTTP {res.status_code}")
    print(json.dumps(res.data, indent=2))

    # 7. Savings Goals
    res = client.get('/api/savings/goals/')
    print(f"\n[7] GET /api/savings/goals/ -> HTTP {res.status_code}")
    print(json.dumps(res.data, indent=2))

    # 8. Investment Calculator
    res = client.post('/api/savings/investments/calculate/', {
        'initial_investment': 25000,
        'monthly_contribution': 2500,
        'annual_return_rate': 12,
        'duration_years': 5
    }, format='json')
    print(f"\n[8] POST /api/savings/investments/calculate/ -> HTTP {res.status_code}")
    print(json.dumps(res.data, indent=2))

    print("\n=================== ALL ENDPOINT CHECKS COMPLETE ===================")


if __name__ == '__main__':
    run_api_checks()
