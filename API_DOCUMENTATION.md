# Implemented Django API Documentation

> Only endpoints currently implemented in `django_backend/` are documented below. Planned CRUD/summary endpoints are documented separately in `API_ENDPOINTS.md`.

---

## 1. `GET /api/v1/health/`
- **Purpose:** Verify MySQL connectivity.
- **Authentication / Permissions:** `AllowAny` (public).
- **Request Fields:** None.
- **Responses:**
  - `200 OK`: `{ "success": true, "data": { "status": "ok", "database": "mysql" } }`
  - `503 Service Unavailable`: `{ "success": false, "message": "Database connection unavailable." }`

## 2. `POST /api/v1/auth/google/`
- **Purpose:** Verify a Google Identity Services ID token server-side, authenticate or create a Django `auth_user` (`google_<sub>`), return an app `access` token, and set an `HttpOnly` refresh cookie (`sms_refresh_token`).
- **Authentication / Permissions:** `AllowAny`, throttled (`auth` scope: `10/minute`).
- **Required Request Fields:** `credential` (string, Google ID token).
- **Optional Fields:** None (frontend profile fields are ignored).
- **Responses:**
  - `201 Created` (new user) / `200 OK` (existing user):
    ```json
    {
      "success": true,
      "data": {
        "created": true,
        "access": "<jwt_access_token>",
        "user": { "id": 1, "username": "google_...", "email": "user@campus.edu", "first_name": "", "last_name": "", "full_name": "User", "is_staff": false, "picture": "", "locale": "en" }
      }
    }
    ```
  - `400 Bad Request`: Missing/blank `credential`.
  - `401 Unauthorized`: Invalid, expired, wrong-audience, wrong-issuer, or unverified-email Google token.
  - `403 Forbidden`: Matched account is inactive.
  - `409 Conflict`: Email already exists on a non-Google account (auto-linking blocked).
  - `503 Service Unavailable`: `GOOGLE_CLIENT_ID` is not configured.

## 3. `POST /api/v1/auth/token/refresh/`
- **Purpose:** Rotate the refresh token (blacklisting the old token) and issue a new `access` token + `HttpOnly` refresh cookie.
- **Authentication / Permissions:** `AllowAny`, throttled (`auth` scope: `10/minute`).
- **Input:** `sms_refresh_token` `HttpOnly` cookie (preferred) or optional JSON `{ "refresh": "<token>" }`.
- **Responses:**
  - `200 OK`: `{ "success": true, "data": { "access": "<new_jwt_access_token>" } }`
  - `401 Unauthorized`: Missing, invalid, expired, or blacklisted refresh token.

## 4. `POST /api/v1/auth/token/verify/`
- **Purpose:** Verify an application `access` or `refresh` JWT.
- **Authentication / Permissions:** `AllowAny`, throttled (`auth` scope: `10/minute`).
- **Required Request Fields:** `token` (string).
- **Responses:**
  - `200 OK`: `{ "success": true, "data": { "valid": true, "type": "access" } }` (or `"refresh"`)
  - `400 Bad Request`: Missing `token`.
  - `401 Unauthorized`: Invalid or expired token.

## 5. `POST /api/v1/auth/logout/`
- **Purpose:** Blacklist the refresh token and clear the `sms_refresh_token` cookie.
- **Authentication / Permissions:** `AllowAny`.
- **Input:** `sms_refresh_token` cookie or optional JSON `{ "refresh": "<token>" }`.
- **Responses:**
  - `200 OK`: `{ "success": true, "message": "Logged out successfully." }`

## 6. `GET /api/v1/auth/me/`
- **Purpose:** Return the authenticated user's profile (user-scoped to `request.user.pk`).
- **Authentication / Permissions:** `IsAuthenticated` (`Authorization: Bearer <access>`).
- **Responses:**
  - `200 OK`: `{ "success": true, "data": { "user": { "id": 1, "username": "...", "email": "...", "first_name": "...", "last_name": "...", "full_name": "...", "is_staff": false, "picture": "", "locale": "" } } }`
  - `401 Unauthorized`: Missing, invalid, or expired access token.
