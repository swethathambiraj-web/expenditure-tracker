"""
Serializers for authentication and user profiles.
"""

from rest_framework import serializers
from django.contrib.auth.models import User
from .models import UserProfile


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']


class UserProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    first_name = serializers.CharField(write_only=True, required=False, allow_blank=True)
    email = serializers.EmailField(write_only=True, required=False)

    class Meta:
        model = UserProfile
        fields = [
            'id',
            'user',
            'first_name',
            'email',
            'default_monthly_budget',
            'default_monthly_income',
            'currency_symbol',
            'created_at',
            'updated_at',
        ]

    def update(self, instance, validated_data):
        first_name = validated_data.pop('first_name', None)
        email = validated_data.pop('email', None)

        if first_name is not None:
            instance.user.first_name = first_name
        if email is not None:
            instance.user.email = email
        if first_name is not None or email is not None:
            instance.user.save()

        return super().update(instance, validated_data)


class RegisterSerializer(serializers.Serializer):
    name = serializers.CharField(required=True, max_length=150)
    email = serializers.EmailField(required=True)
    password = serializers.CharField(required=True, min_length=6, write_only=True)
    confirm_password = serializers.CharField(required=True, min_length=6, write_only=True)
    username = serializers.CharField(required=False, allow_blank=True, allow_null=True, max_length=150)

    def validate_email(self, value):
        norm_email = value.lower().strip()
        if User.objects.filter(email__iexact=norm_email).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return norm_email

    def validate(self, attrs):
        if attrs.get('password') != attrs.get('confirm_password'):
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        return attrs

    def create(self, validated_data):
        email = validated_data.get('email').lower().strip()
        name = validated_data.get('name', '').strip()
        password = validated_data.get('password')
        username = validated_data.get('username')

        if not username:
            # Use email prefix or unique username
            base_username = email.split('@')[0]
            candidate = base_username
            counter = 1
            while User.objects.filter(username=candidate).exists():
                candidate = f"{base_username}_{counter}"
                counter += 1
            username = candidate
        else:
            if User.objects.filter(username=username).exists():
                raise serializers.ValidationError({"username": "This username is already taken."})

        user = User.objects.create_user(
            username=username,
            email=email,
            password=password,
            first_name=name
        )
        return user
