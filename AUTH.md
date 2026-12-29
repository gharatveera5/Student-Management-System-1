# Google Authentication & Environment Setup Guide (`AUTH.md`)

A beginner-friendly step-by-step guide to configuring Google OAuth 2.0, Django, JWT, and MySQL credentials for this project.

## 1. Google Cloud Setup

1. Open [https://console.cloud.google.com/](https://console.cloud.google.com/).
2. Create or select a Google Cloud project.
3. Configure **Google Auth Platform**.
4. Configure application **branding** (app name, support email, developer contact email).
5. Configure **audience** (External for testing or Internal for Workspace orgs).
6. Add **test users** if your app is in **Testing** mode.
7. Open **Clients**.
8. Create an **OAuth 2.0 Client ID**.
9. Select **Web Application**.
10. Configure **Authorized JavaScript origins**:
    - Development frontend: `http://localhost:5173`
    - Development backend: `http://localhost:8000`
    - Production frontend: `https://your-domain.com`
    - Production backend: `https://api.your-domain.com`
11. Configure **Authorized redirect URIs** only if your OAuth flow uses redirects. *(Our current Google Identity Services ID-token popup flow uses Authorized JavaScript origins and does not require a callback redirect URI.)*
12. Save the configuration and copy the **Client ID**.

> **JavaScript origins vs Redirect URIs:** JavaScript origins authorize the browser page origin where the Google Sign-In button renders and requests an ID token. Redirect URIs are only used when Google redirects the user's browser back to a server URL with an authorization code.

## 2. Credential Table

| Variable | Purpose | Mandatory |
|---|---|---|
| `GOOGLE_CLIENT_ID` | Google OAuth client | Yes |
| `GOOGLE_CLIENT_SECRET` | Server-side OAuth secret | Only if required by implementation (not needed for current GIS ID-token flow) |
| `DJANGO_SECRET_KEY` | Django security | Yes |
| `DB_NAME` | Database name | Yes |
| `DB_USER` | Database username | Yes |
| `DB_PASSWORD` | Database password | Yes |
| `DB_HOST` | Database hostname | Yes |
| `DB_PORT` | Database port | Yes |

*(Also set `VITE_GOOGLE_CLIENT_ID` to the same public Client ID so the frontend button renders.)*

## 3. Filling `.env` & Generating `DJANGO_SECRET_KEY`

Generate a strong Django secret key:

```powershell
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

Paste your values into `.env` (already ignored by `.gitignore`), never commit `.env`, never expose `DJANGO_SECRET_KEY` or `DB_PASSWORD` in `VITE_*` variables, and restart Django (`python django_backend/manage.py runserver`) and Vite (`npm run dev`) after editing `.env`.

## 4. Troubleshooting

- **`redirect_uri_mismatch`**: Only applies to redirect flows; verify the URI matches character-for-character in Google Cloud Console.
- **`origin_mismatch`**: Add the exact frontend origin (e.g. `http://localhost:5173`, no trailing slash) under **Authorized JavaScript origins**.
- **`access_denied`**: User cancelled or is not allowed in Testing mode; add their Google account under Test Users.
- **Invalid client ID**: Ensure `GOOGLE_CLIENT_ID` and `VITE_GOOGLE_CLIENT_ID` match the Web Application Client ID in `.env`.
- **OAuth consent screen errors / Testing-mode restrictions**: Complete branding fields and add test users while publishing status is Testing.
- **Invalid Google ID tokens (`401`)**: Check system clock sync, matching `GOOGLE_CLIENT_ID`, and that the user's Google email is verified.
- **CORS errors**: Confirm `FRONTEND_ORIGIN` in `.env` matches your browser origin exactly.
- **MySQL connection failures (`1045` / `503`)**: Verify `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, and that MySQL is running and the `SMS` database exists.
- **JWT authentication failures (`401`)**: Confirm `Authorization: Bearer <access>` is sent, tokens are not expired, and cookies are enabled (`credentials: 'include'`) for `/api/v1/auth/token/refresh/`.

## 5. Setup Checklist

- [ ] Google Cloud project created.
- [ ] Google Auth Platform configured.
- [ ] OAuth consent screen configured.
- [ ] Test users added if necessary.
- [ ] OAuth Client ID generated.
- [ ] Authorized origins configured.
- [ ] Redirect URIs configured if required.
- [ ] GOOGLE_CLIENT_ID added.
- [ ] GOOGLE_CLIENT_SECRET added if required.
- [ ] MySQL credentials configured.
- [ ] Database connectivity verified.
- [ ] Google Login tested locally.
- [ ] Production configuration prepared.
- [ ] JWT authentication verified.

## Credentials I Need to Configure Manually

| Variable | Where to Obtain | Mandatory |
|---|---|---|
| `GOOGLE_CLIENT_ID` | Google Cloud Console → Google Auth Platform → Clients → Web Application | Yes |
| `VITE_GOOGLE_CLIENT_ID` | Same public Client ID as `GOOGLE_CLIENT_ID` | Yes (frontend button) |
| `GOOGLE_CLIENT_SECRET` | Google Cloud Console → Clients (only if switching to authorization-code flow) | No (not used by current GIS ID-token flow) |
| `DJANGO_SECRET_KEY` | Generate locally with `get_random_secret_key()` | Yes |
| `DB_NAME` | Your MySQL database name (`SMS`) | Yes |
| `DB_USER` | Your MySQL server user | Yes |
| `DB_PASSWORD` | Your MySQL user password | Yes |
| `DB_HOST` | `127.0.0.1` (local) or cloud MySQL host | Yes |
| `DB_PORT` | `3306` (default MySQL port) | Yes |
