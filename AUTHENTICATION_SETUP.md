# Authentication Setup Guide

This document describes the actual Google OAuth 2.0, Django REST Framework, and SimpleJWT implementation in this repository.

## 1. Architecture Overview

- **Frontend (`src/`):** Uses Google Identity Services (`https://accounts.google.com/gsi/client` loaded in `index.html`) to obtain a Google ID token (`credential`) on `/login` (`AdminAccessPage` in `src/App.jsx`).
- **Backend (`django_backend/`):** Verifies the Google ID token server-side with `google-auth` (`google.oauth2.id_token.verify_oauth2_token`) in `django_backend/accounts/views.py`, looks up or creates a user in Django's built-in `auth_user` table (no duplicate user/profile tables), and issues application JWTs via `djangorestframework-simplejwt`.

## 2. Backend Authentication Flow

1. Frontend renders the official Google Sign-In button using `VITE_GOOGLE_CLIENT_ID`.
2. Google returns a signed ID token (`response.credential`).
3. Frontend sends `POST /api/v1/auth/google/` with `{ "credential": "<google_id_token>" }` and `credentials: "include"`.
4. Django verifies signature, audience (`GOOGLE_CLIENT_ID`), issuer (`accounts.google.com` or `https://accounts.google.com`), expiration, issued-at, and `email_verified === true`.
5. Django finds/creates `auth_user` with `username = f"google_{sub}"` inside `transaction.atomic()` (handles `IntegrityError` for concurrent sign-ups; rejects duplicate emails without auto-linking with `409 Conflict`).
6. Django returns a short-lived `access` token in JSON and sets the `refresh` token as an `HttpOnly`, `SameSite=Lax`, `Secure` (env-controlled) cookie named `sms_refresh_token` (`path=/api/v1/auth/`).

## 3. JWT Configuration (`django_backend/config/settings.py`)

- `DEFAULT_AUTHENTICATION_CLASSES`: `['rest_framework_simplejwt.authentication.JWTAuthentication']`
- `DEFAULT_PERMISSION_CLASSES`: `['rest_framework.permissions.IsAuthenticated']`
- `ACCESS_TOKEN_LIFETIME`: `JWT_ACCESS_TOKEN_LIFETIME_MINUTES` (default `15`)
- `REFRESH_TOKEN_LIFETIME`: `JWT_REFRESH_TOKEN_LIFETIME_DAYS` (default `7`)
- `ROTATE_REFRESH_TOKENS`: `True`
- `BLACKLIST_AFTER_ROTATION`: `True`
- `UPDATE_LAST_LOGIN`: `True`
- `AUTH_HEADER_TYPES`: `('Bearer',)`

## 4. Refresh-Token Rotation & Logout

- **`POST /api/v1/auth/token/refresh/`**: Reads the refresh token from the `HttpOnly` cookie (or request body fallback), verifies it, blacklists the old refresh token, creates a new refresh cookie, and returns a new `access` token.
- **`POST /api/v1/auth/logout/`**: Blacklists the refresh token from the cookie (or body fallback) and clears `sms_refresh_token`.

## 5. Frontend Integration (`src/api/auth.js`, `src/api/client.js`, `src/App.jsx`)

- Access tokens are kept **strictly in memory** (`getAccessToken` / `setAccessToken` / `clearAccessToken`); refresh tokens are **never** stored in `localStorage`.
- `refreshAccessToken()` uses a single-flight `refreshPromise` lock to prevent concurrent refresh-rotation races.
- `authFetch()` sends `credentials: 'include'`, attaches `Authorization: Bearer <access>`, and retries once after refreshing on `401`.
- `src/api/client.js` routes all API requests through `authFetch()`.
- Topbar `.profile` displays the signed-in user and calls `logoutSession()` on **Sign out**.

## 6. Pending Configuration

Live Google sign-in requires setting `GOOGLE_CLIENT_ID` and `VITE_GOOGLE_CLIENT_ID` in `.env` (see `AUTH.md`).
