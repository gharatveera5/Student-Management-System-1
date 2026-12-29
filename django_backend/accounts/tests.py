from datetime import timedelta
from unittest.mock import patch

from django.conf import settings
from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from rest_framework.test import APIClient, APIRequestFactory
from rest_framework_simplejwt.tokens import AccessToken, RefreshToken

from .permissions import IsOwnerOrAdmin

User = get_user_model()

VALID_PAYLOAD = {
    'iss': 'https://accounts.google.com',
    'aud': 'test-client-id.apps.googleusercontent.com',
    'sub': '109876543210987654321',
    'email': 'student@campus.edu',
    'email_verified': True,
    'name': 'Test Student',
    'given_name': 'Test',
    'family_name': 'Student',
    'picture': 'https://example.com/photo.jpg',
    'locale': 'en',
}


@override_settings(GOOGLE_CLIENT_ID='test-client-id.apps.googleusercontent.com')
class GoogleAndJWTAuthTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.google_url = '/api/v1/auth/google/'
        self.refresh_url = '/api/v1/auth/token/refresh/'
        self.verify_url = '/api/v1/auth/token/verify/'
        self.logout_url = '/api/v1/auth/logout/'
        self.me_url = '/api/v1/auth/me/'

    @patch('accounts.views.id_token.verify_oauth2_token')
    def test_google_login_issues_access_token_and_httponly_refresh_cookie(self, mock_verify):
        mock_verify.return_value = VALID_PAYLOAD.copy()
        res = self.client.post(self.google_url, {'credential': 'valid-google-token'}, format='json')
        self.assertEqual(res.status_code, 201)
        self.assertIn('access', res.data['data'])
        self.assertIn(settings.JWT_REFRESH_COOKIE_NAME, res.cookies)
        self.assertTrue(res.cookies[settings.JWT_REFRESH_COOKIE_NAME]['httponly'])

    def test_unauthorized_me_access_returns_401(self):
        res = self.client.get(self.me_url)
        self.assertEqual(res.status_code, 401)

    def test_valid_access_token_allows_me(self):
        user = User.objects.create_user(username='google_1', email='u1@campus.edu')
        token = str(AccessToken.for_user(user))
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        res = self.client.get(self.me_url)
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data['data']['user']['email'], 'u1@campus.edu')

    def test_invalid_access_token_returns_401(self):
        self.client.credentials(HTTP_AUTHORIZATION='Bearer not-a-valid-jwt')
        res = self.client.get(self.me_url)
        self.assertEqual(res.status_code, 401)

    def test_expired_access_token_returns_401(self):
        user = User.objects.create_user(username='google_2', email='u2@campus.edu')
        token = AccessToken.for_user(user)
        token.set_exp(lifetime=timedelta(seconds=-10))
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {str(token)}')
        res = self.client.get(self.me_url)
        self.assertEqual(res.status_code, 401)

    def test_refresh_rotation_blacklists_old_token(self):
        user = User.objects.create_user(username='google_3', email='u3@campus.edu')
        old_refresh = str(RefreshToken.for_user(user))

        self.client.cookies[settings.JWT_REFRESH_COOKIE_NAME] = old_refresh
        res = self.client.post(self.refresh_url)
        self.assertEqual(res.status_code, 200)
        self.assertIn('access', res.data['data'])
        new_refresh = res.cookies[settings.JWT_REFRESH_COOKIE_NAME].value
        self.assertNotEqual(old_refresh, new_refresh)

        # Reusing old rotated refresh token must fail
        self.client.cookies[settings.JWT_REFRESH_COOKIE_NAME] = old_refresh
        res_reuse = self.client.post(self.refresh_url)
        self.assertEqual(res_reuse.status_code, 401)

    def test_invalid_refresh_token_returns_401(self):
        self.client.cookies[settings.JWT_REFRESH_COOKIE_NAME] = 'invalid-refresh'
        res = self.client.post(self.refresh_url)
        self.assertEqual(res.status_code, 401)

    def test_logout_blacklists_refresh_token(self):
        user = User.objects.create_user(username='google_4', email='u4@campus.edu')
        refresh = str(RefreshToken.for_user(user))
        self.client.cookies[settings.JWT_REFRESH_COOKIE_NAME] = refresh
        res = self.client.post(self.logout_url)
        self.assertEqual(res.status_code, 200)

        # After logout, refresh token cannot be used
        self.client.cookies[settings.JWT_REFRESH_COOKIE_NAME] = refresh
        res_after = self.client.post(self.refresh_url)
        self.assertEqual(res_after.status_code, 401)

    def test_token_verify_valid_and_invalid(self):
        user = User.objects.create_user(username='google_5', email='u5@campus.edu')
        token = str(AccessToken.for_user(user))
        res_ok = self.client.post(self.verify_url, {'token': token}, format='json')
        self.assertEqual(res_ok.status_code, 200)
        self.assertTrue(res_ok.data['data']['valid'])

        res_bad = self.client.post(self.verify_url, {'token': 'invalid'}, format='json')
        self.assertEqual(res_bad.status_code, 401)

    def test_owner_or_admin_permission_prevents_idor(self):
        owner = User.objects.create_user(username='owner', email='owner@campus.edu')
        other = User.objects.create_user(username='other', email='other@campus.edu')
        admin = User.objects.create_user(username='admin', email='admin@campus.edu', is_staff=True)
        perm = IsOwnerOrAdmin()

        class DummyOwned:
            user_id = owner.id

        factory = APIRequestFactory()
        req = factory.get('/')

        req.user = other
        self.assertFalse(perm.has_object_permission(req, None, DummyOwned()))

        req.user = owner
        self.assertTrue(perm.has_object_permission(req, None, DummyOwned()))

        req.user = admin
        self.assertTrue(perm.has_object_permission(req, None, DummyOwned()))
