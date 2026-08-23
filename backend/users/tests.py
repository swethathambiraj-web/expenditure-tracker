"""
Tests for user authentication and profile endpoints.
"""

from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from rest_framework import status
from rest_framework.authtoken.models import Token


class AuthTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_register_user_success(self):
        response = self.client.post('/api/auth/register/', {
            'name': 'Test User',
            'email': 'test@example.com',
            'password': 'password123',
            'confirm_password': 'password123',
        }, format='json')

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(response.data['success'])
        self.assertIn('token', response.data['data'])
        self.assertEqual(response.data['data']['user']['email'], 'test@example.com')
        self.assertEqual(response.data['data']['user']['first_name'], 'Test User')

    def test_register_mismatched_passwords(self):
        response = self.client.post('/api/auth/register/', {
            'name': 'Test User',
            'email': 'test2@example.com',
            'password': 'password123',
            'confirm_password': 'different_password',
        }, format='json')

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(response.data['success'])

    def test_login_success(self):
        user = User.objects.create_user(
            username='userlogin',
            email='userlogin@example.com',
            password='securepassword'
        )
        response = self.client.post('/api/auth/login/', {
            'email': 'userlogin@example.com',
            'password': 'securepassword'
        }, format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['success'])
        self.assertIn('token', response.data['data'])

    def test_profile_get_and_update(self):
        user = User.objects.create_user(
            username='profileuser',
            email='profile@example.com',
            password='password123',
            first_name='Original Name'
        )
        token, _ = Token.objects.get_or_create(user=user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token.key}')

        get_res = self.client.get('/api/auth/profile/')
        self.assertEqual(get_res.status_code, status.HTTP_200_OK)

        update_res = self.client.put('/api/auth/profile/', {
            'default_monthly_budget': 35000.00,
            'default_monthly_income': 50000.00,
            'first_name': 'Updated Name'
        }, format='json')

        self.assertEqual(update_res.status_code, status.HTTP_200_OK)
        self.assertEqual(float(update_res.data['data']['default_monthly_budget']), 35000.00)
