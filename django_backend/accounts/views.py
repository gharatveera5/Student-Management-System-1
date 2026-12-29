from django.conf import settings
from django.contrib.auth import get_user_model
from django.db import IntegrityError, transaction
from google.auth.exceptions import GoogleAuthError
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import AccessToken, RefreshToken

from .serializers import GoogleAuthSerializer

User = get_user_model()
ALLOWED_ISSUERS = ('accounts.google.com', 'https://accounts.google.com')


def _set_refresh_cookie(response: Response, refresh_token: str) -> None:
    max_age = int(settings.SIMPLE_JWT['REFRESH_TOKEN_LIFETIME'].total_seconds())
    response.set_cookie(
        key=settings.JWT_REFRESH_COOKIE_NAME,
        value=refresh_token,
        max_age=max_age,
        httponly=True,
        secure=settings.JWT_REFRESH_COOKIE_SECURE,
        samesite=settings.JWT_REFRESH_COOKIE_SAMESITE,
        path='/api/v1/auth/',
    )


def _clear_refresh_cookie(response: Response) -> None:
    response.delete_cookie(
        key=settings.JWT_REFRESH_COOKIE_NAME,
        path='/api/v1/auth/',
        samesite=settings.JWT_REFRESH_COOKIE_SAMESITE,
    )


def _serialize_user(user, identity=None) -> dict:
    full_name = (identity or {}).get('name') or user.get_full_name() or user.email
    return {
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'first_name': user.first_name,
        'last_name': user.last_name,
        'full_name': full_name,
        'is_staff': user.is_staff,
        'picture': (identity or {}).get('picture', ''),
        'locale': (identity or {}).get('locale', ''),
    }


def verify_google_id_token(raw_token: str, client_id: str) -> dict:
    transport = google_requests.Request()
    payload = id_token.verify_oauth2_token(raw_token, transport, client_id)

    issuer = payload.get('iss')
    if issuer not in ALLOWED_ISSUERS:
        raise ValueError('Invalid token issuer.')
    if not payload.get('sub'):
        raise ValueError('Missing Google subject identifier.')
    if payload.get('email_verified') is not True:
        raise ValueError('Google email address is not verified.')

    email = (payload.get('email') or '').strip().lower()
    if not email:
        raise ValueError('Google token does not contain an email address.')

    return {
        'sub': str(payload['sub']),
        'email': email,
        'email_verified': True,
        'name': (payload.get('name') or '').strip(),
        'given_name': (payload.get('given_name') or '').strip(),
        'family_name': (payload.get('family_name') or '').strip(),
        'picture': (payload.get('picture') or '').strip(),
        'locale': (payload.get('locale') or '').strip(),
    }


def _get_or_create_google_user(identity: dict):
    google_username = f"google_{identity['sub']}"
    user = User.objects.filter(username=google_username).first()
    if user is not None:
        return user, False

    if User.objects.filter(email__iexact=identity['email']).exists():
        raise PermissionError('An account with this email already exists and cannot be automatically linked.')

    try:
        with transaction.atomic():
            user = User.objects.create_user(
                username=google_username,
                email=identity['email'],
                first_name=identity['given_name'][:150],
                last_name=identity['family_name'][:150],
            )
            user.set_unusable_password()
            user.save(update_fields=['password'])
            return user, True
    except IntegrityError:
        user = User.objects.filter(username=google_username).first()
        if user is not None:
            return user, False
        raise


@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([ScopedRateThrottle])
def google_auth(request):
    """POST /api/v1/auth/google/ — Verify Google ID token and issue app JWTs."""
    client_id = (getattr(settings, 'GOOGLE_CLIENT_ID', '') or '').strip()
    if not client_id:
        return Response(
            {'success': False, 'message': 'Google authentication is not configured on the server.'},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )

    serializer = GoogleAuthSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(
            {'success': False, 'message': 'Invalid Google authentication request.', 'errors': serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        identity = verify_google_id_token(serializer.validated_data['credential'], client_id)
    except (ValueError, GoogleAuthError):
        return Response(
            {'success': False, 'message': 'Invalid or expired Google ID token.'},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    try:
        user, created = _get_or_create_google_user(identity)
    except PermissionError as exc:
        return Response({'success': False, 'message': str(exc)}, status=status.HTTP_409_CONFLICT)

    if not user.is_active:
        return Response({'success': False, 'message': 'This account is inactive.'}, status=status.HTTP_403_FORBIDDEN)

    refresh = RefreshToken.for_user(user)
    response = Response(
        {
            'success': True,
            'data': {
                'created': created,
                'access': str(refresh.access_token),
                'user': _serialize_user(user, identity),
            },
        },
        status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
    )
    _set_refresh_cookie(response, str(refresh))
    return response


@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([ScopedRateThrottle])
def token_refresh(request):
    """POST /api/v1/auth/token/refresh/ — Rotate refresh token (cookie preferred) and return new access token."""
    raw_refresh = request.COOKIES.get(settings.JWT_REFRESH_COOKIE_NAME) or (
        request.data.get('refresh') if isinstance(request.data, dict) else None
    )
    if not raw_refresh:
        return Response({'success': False, 'message': 'Refresh token is required.'}, status=status.HTTP_401_UNAUTHORIZED)

    try:
        old_refresh = RefreshToken(raw_refresh)
        user_id = old_refresh.get('user_id')
        user = User.objects.filter(id=user_id, is_active=True).first()
        if user is None:
            return Response({'success': False, 'message': 'User not found or inactive.'}, status=status.HTTP_401_UNAUTHORIZED)

        old_refresh.blacklist()
        new_refresh = RefreshToken.for_user(user)
    except TokenError:
        response = Response({'success': False, 'message': 'Invalid or expired refresh token.'}, status=status.HTTP_401_UNAUTHORIZED)
        _clear_refresh_cookie(response)
        return response

    response = Response({'success': True, 'data': {'access': str(new_refresh.access_token)}}, status=status.HTTP_200_OK)
    _set_refresh_cookie(response, str(new_refresh))
    return response


@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([ScopedRateThrottle])
def token_verify(request):
    """POST /api/v1/auth/token/verify/ — Verify an application access or refresh token."""
    token = request.data.get('token') if isinstance(request.data, dict) else None
    if not token:
        return Response({'success': False, 'message': 'Token is required.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        AccessToken(token)
        return Response({'success': True, 'data': {'valid': True, 'type': 'access'}}, status=status.HTTP_200_OK)
    except TokenError:
        pass

    try:
        RefreshToken(token)
        return Response({'success': True, 'data': {'valid': True, 'type': 'refresh'}}, status=status.HTTP_200_OK)
    except TokenError:
        return Response({'success': False, 'message': 'Invalid or expired token.'}, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['POST'])
@permission_classes([AllowAny])
def logout_view(request):
    """POST /api/v1/auth/logout/ — Blacklist refresh token and clear HttpOnly cookie."""
    raw_refresh = request.COOKIES.get(settings.JWT_REFRESH_COOKIE_NAME) or (
        request.data.get('refresh') if isinstance(request.data, dict) else None
    )
    if raw_refresh:
        try:
            RefreshToken(raw_refresh).blacklist()
        except TokenError:
            pass

    response = Response({'success': True, 'message': 'Logged out successfully.'}, status=status.HTTP_200_OK)
    _clear_refresh_cookie(response)
    return response


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me_view(request):
    """GET /api/v1/auth/me/ — Return authenticated user's profile (user-scoped)."""
    user = User.objects.filter(pk=request.user.pk).first()
    if user is None:
        return Response({'success': False, 'message': 'Authenticated user not found.'}, status=status.HTTP_401_UNAUTHORIZED)
    return Response({'success': True, 'data': {'user': _serialize_user(user)}}, status=status.HTTP_200_OK)
