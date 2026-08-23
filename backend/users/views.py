"""
Function-based views for user registration, authentication, and profile management.
"""

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.authtoken.models import Token
from rest_framework import status
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from core.utils import standard_response
from .serializers import RegisterSerializer, UserProfileSerializer, UserSerializer


@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    """
    Register a new user and return auth token and user details.
    """
    name = request.data.get('name')
    email = request.data.get('email')
    password = request.data.get('password')
    confirm_password = request.data.get('confirm_password')
    username = request.data.get('username')

    payload = {
        'name': name,
        'email': email,
        'password': password,
        'confirm_password': confirm_password,
    }
    if username:
        payload['username'] = username

    serializer = RegisterSerializer(data=payload)
    if not serializer.is_valid():
        return standard_response(
            success=False,
            message="Registration validation failed.",
            errors=serializer.errors,
            status_code=status.HTTP_400_BAD_REQUEST
        )

    user = serializer.save()
    token, _ = Token.objects.get_or_create(user=user)

    user_data = UserSerializer(user).data
    profile_data = {
        'default_monthly_budget': str(user.profile.default_monthly_budget),
        'default_monthly_income': str(user.profile.default_monthly_income),
        'currency_symbol': user.profile.currency_symbol,
    }

    return standard_response(
        success=True,
        message="Account registered successfully.",
        data={
            'token': token.key,
            'user': user_data,
            'profile': profile_data,
        },
        status_code=status.HTTP_201_CREATED
    )


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    """
    Log in a user via email or username and password, returning auth token.
    """
    login_id = request.data.get('email') or request.data.get('username')
    password = request.data.get('password')

    if not login_id or not password:
        return standard_response(
            success=False,
            message="Please provide both email/username and password.",
            errors={"credentials": "Email/Username and password are required."},
            status_code=status.HTTP_400_BAD_REQUEST
        )

    # Allow login with either username or email
    username = login_id.strip()
    if '@' in username:
        user_obj = User.objects.filter(email__iexact=username).first()
        if user_obj:
            username = user_obj.username

    user = authenticate(username=username, password=password)

    if not user:
        return standard_response(
            success=False,
            message="Invalid credentials. Please verify and try again.",
            errors={"credentials": "Invalid email/username or password."},
            status_code=status.HTTP_401_UNAUTHORIZED
        )

    token, _ = Token.objects.get_or_create(user=user)
    user_data = UserSerializer(user).data
    profile_data = {
        'default_monthly_budget': str(user.profile.default_monthly_budget),
        'default_monthly_income': str(user.profile.default_monthly_income),
        'currency_symbol': user.profile.currency_symbol,
    }

    return standard_response(
        success=True,
        message="Logged in successfully.",
        data={
            'token': token.key,
            'user': user_data,
            'profile': profile_data,
        },
        status_code=status.HTTP_200_OK
    )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    """
    Log out the authenticated user by deleting their auth token.
    """
    try:
        Token.objects.filter(user=request.user).delete()
    except Exception:
        pass

    return standard_response(
        success=True,
        message="Logged out successfully.",
        data=None,
        status_code=status.HTTP_200_OK
    )


@api_view(['GET', 'PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def profile_view(request):
    """
    Retrieve or update user profile and financial defaults.
    """
    profile = request.user.profile

    if request.method == 'GET':
        serializer = UserProfileSerializer(profile)
        return standard_response(
            success=True,
            message="Profile retrieved successfully.",
            data=serializer.data,
            status_code=status.HTTP_200_OK
        )

    # PUT / PATCH
    update_data = {}
    if request.data.get('default_monthly_budget') is not None:
        update_data['default_monthly_budget'] = request.data.get('default_monthly_budget')
    if request.data.get('default_monthly_income') is not None:
        update_data['default_monthly_income'] = request.data.get('default_monthly_income')
    if request.data.get('currency_symbol') is not None:
        update_data['currency_symbol'] = request.data.get('currency_symbol')
    if request.data.get('name') is not None:
        update_data['first_name'] = request.data.get('name')
    elif request.data.get('first_name') is not None:
        update_data['first_name'] = request.data.get('first_name')
    if request.data.get('email') is not None:
        update_data['email'] = request.data.get('email')

    serializer = UserProfileSerializer(profile, data=update_data, partial=True)
    if not serializer.is_valid():
        return standard_response(
            success=False,
            message="Unable to update profile.",
            errors=serializer.errors,
            status_code=status.HTTP_400_BAD_REQUEST
        )

    serializer.save()
    return standard_response(
        success=True,
        message="Profile updated successfully.",
        data=serializer.data,
        status_code=status.HTTP_200_OK
    )
