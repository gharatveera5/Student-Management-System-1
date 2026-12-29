# Authentication & MySQL Implementation Report

## 1. Architecture Overview
- **Frontend:** React 19 + Vite SPA (`src/`) using Google Identity Services (`index.html`), in-memory access tokens (`src/api/auth.js`), `HttpOnly` refresh cookies (`credentials: 'include'`), and `authFetch()` (`src/api/client.js`).
- **Backend:** Django 6.1.4 + DRF 3.18.3 + SimpleJWT 5.5.1 + `google-auth` + `mysqlclient` 2.3.2 inside `django_backend/`.
- **Database:** MySQL (`django.db.backends.mysql`) with 14 unmanaged models (`managed = False`) mapped to `_source/database/schema.sql`.

## 2. Files Created & Modified
- **Created:**
  - `requirements.txt`
  - `django_backend/manage.py`
  - `django_backend/config/{__init__,settings,urls,wsgi,asgi}.py`
  - `django_backend/accounts/{__init__,apps,serializers,views,urls,permissions,tests}.py`
  - `django_backend/sms_api/{__init__,apps,models,views,urls}.py`
  - `src/api/auth.js`
  - `AUTHENTICATION_SETUP.md`, `DATABASE_SETUP.md`, `API_DOCUMENTATION.md`, `DEPLOYMENT.md`, `AUTH.md`, `AUTHENTICATION_IMPLEMENTATION_REPORT.md`
- **Modified:**
  - `index.html` (GIS client script)
  - `src/api/client.js` (uses `authFetch`)
  - `src/App.jsx` (`AdminAccessPage` Google Sign-In + Topbar user profile & sign out)
  - `.env.example`, `.env` (added Django/MySQL/Google/JWT placeholders)

## 3. Dependencies Added (`requirements.txt`)
- `Django>=6.1,<7` (installed `6.1.4`)
- `djangorestframework>=3.16` (installed `3.18.3`)
- `djangorestframework-simplejwt>=5.5` (installed `5.5.1`)
- `django-cors-headers>=4.7` (installed `4.9.0`)
- `mysqlclient>=2.2` (installed `2.3.2`)
- `python-dotenv>=1.1` (installed `1.2.5`)
- `google-auth>=2.35` (installed `2.63.7`)
- `requests>=2.32` (installed `2.34.2`)

## 4. Implemented Endpoints
- `GET /api/v1/health/`
- `POST /api/v1/auth/google/`
- `POST /api/v1/auth/token/refresh/`
- `POST /api/v1/auth/token/verify/`
- `POST /api/v1/auth/logout/`
- `GET /api/v1/auth/me/`

## 5. Security Implementation
- Server-side Google ID token verification (`signature`, `aud`, `iss`, `exp`, `email_verified`).
- Stable `google_<sub>` user mapping inside `transaction.atomic()`; blocks automatic email linking (`409`).
- SimpleJWT rotation + blacklist; `HttpOnly` + `SameSite=Lax` + env-controlled `Secure` refresh cookie; in-memory frontend access token with single-flight refresh lock.
- DRF throttling (`anon`: `60/min`, `user`: `120/min`, `auth`: `10/min`).
- `IsAuthenticated` default permission + `IsOwnerOrAdmin` object-level permission helper.

## 6. Test & Migration Status
- **Automated Tests (`accounts/tests.py`):** **10 passed, 0 failed, 0 skipped** (`0.057s`, in-memory SQLite + mocked Google verification).
- **System Check:** `System check identified no issues (0 silenced).`
- **Frontend Build:** `npm run build` passed (`1.66s`).
- **Migrations:** Not yet run against MySQL (awaiting `DB_PASSWORD` in `.env` and approval).

## 7. Remaining Setup Tasks & Known Issues
- Set `DB_PASSWORD`, `DJANGO_SECRET_KEY`, `GOOGLE_CLIENT_ID`, and `VITE_GOOGLE_CLIENT_ID` in `.env`.
- Run `python django_backend/manage.py migrate` once MySQL connects.
- Live Google sign-in and live MySQL integration tests have not yet been executed because real credentials are not configured.
- All 14 `sms_api` CRUD ViewSets remain planned (not yet implemented in Django).
