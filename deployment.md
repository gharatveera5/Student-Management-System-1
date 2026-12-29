# Deploy Student Management System to Vercel

This project is a Vite + React single-page frontend. Vercel can host the built frontend as a static site. This repository does **not** include the API server or database. In backend mode, you must have a separate API server running before the live records can load.

## 1. Data mode behavior (localhost and deployment)

Both local development and Vercel deployments start in **Demo (seed) mode** with the same starter records (`25` students, `5` departments, `7` courses, `12` faculty members, and `75` attendance entries from `backend/seedData.js`).

| Mode | Default | How it changes | What users see |
|---|---|---|---|
| Demo | Yes (localhost & deployment) | Manual switch in **Settings** (`Use demo data`) | Sample students, departments, faculty, courses, and attendance. Edits are saved in that browser's `localStorage` and only change when manually modified. |
| Backend | No | Manual switch in **Settings** (`Use backend API`) | Records returned by `VITE_API_BASE_URL`. Failed requests show an error state; the app does not fall back to demo records. |

Because the active mode is stored per browser in `localStorage` (`sms_data_source`), localhost and deployed builds behave identically and never switch automatically based on environment variables.

The sample `.env.example` configures the optional local API URL and CORS origin. Copy it to `.env` (or `.env.local`) for local backend work:

```powershell
Copy-Item .env.example .env
```

Edit `.env`, save it, and restart `npm run dev` (or `npm run dev:all`) after changing `VITE_API_BASE_URL`. For example:

```dotenv
VITE_API_BASE_URL=http://localhost:5000/api
FRONTEND_ORIGIN=http://localhost:5173
```

Then open **Settings** in the app and click **Use backend API** whenever you want to switch manually.

## 2. Check the project before uploading

From the project folder, run:

```powershell
npm ci
npm run build
```

The production files are generated in `dist/`. Vercel is configured by `vercel.json` to run `npm ci`, run `npm run build`, and serve `dist/`. The fallback rewrite lets direct visits and browser refreshes load the React app, where unknown paths show the app's 404 page.

Before committing, review what Git will upload:

```powershell
git status --short
git check-ignore -v .env.local .env.production
```

Do not commit `.env.local`, database passwords, private keys, access tokens, or other secrets. Values beginning with `VITE_` are included in the browser build and are public to every site visitor. `VITE_API_BASE_URL` is a public URL, not a secret.

## 3. Push this project to GitHub

This folder already has Git history, uses the `main` branch, and has an `origin` remote. To check the destination:

```powershell
git remote -v
git branch --show-current
```

If the `origin` URL is the GitHub repository you want to use, review the status, then commit and push the prepared changes:

```powershell
git add -A
git status --short
git commit -m "Prepare Student Management System for deployment"
git push origin main
```

The `git status` command after `git add -A` is a final review of the files included in the commit. Check that no private `.env` file appears. The project has a `.gitignore` that excludes dependency folders, build output, Vercel metadata, and `.env*` files except `.env.example`.

If you need to create a **new** GitHub repository, sign in to GitHub, choose **New repository**, give it a name, and create it without adding a README, license, or `.gitignore` (this local project already has those). Copy the repository's HTTPS URL. Keep the existing `origin` unchanged and add the new destination under another name:

```powershell
git remote add github https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git add -A
git status --short
git commit -m "Prepare Student Management System for deployment"
git push -u github main
```

Replace the URL placeholders with the URL GitHub displays. GitHub's official instructions cover [pushing locally hosted code](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github).

## 4. Import the repository into Vercel

1. Sign in to Vercel and choose **Add New > Project**.
2. Connect GitHub if prompted, then select the Student Management System repository and choose **Import**.
3. Set **Root Directory** to the repository root (`./`).
4. Confirm **Framework Preset** is **Vite**.
5. Confirm the build settings are:

   | Setting | Value |
   |---|---|
   | Install Command | `npm ci` |
   | Build Command | `npm run build` |
   | Output Directory | `dist` |

   The repository's `vercel.json` already specifies these settings. Vercel's [Vite guide](https://vercel.com/docs/frameworks/frontend/vite) and [build configuration guide](https://vercel.com/docs/builds/configure-a-build) explain the automatic framework detection and build overrides.

6. Open **Environment Variables** in the project setup/settings and add the values for the mode you chose below. Select the environments where each value should apply (usually **Production** and **Preview**; add **Development** if you use `vercel dev`).
7. Review the configuration before selecting **Deploy**.

Vercel currently offers Node.js 26.x by default, and this project's `package.json` engine range accepts it. Node.js 22.x also satisfies the project requirement. If changing the Vercel Node version, use one supported by Vercel and by Vite 8. See [Vercel Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) and [Vite's Node requirements](https://vite.dev/guide/).

## 5. Set Vercel environment variables

Add these in **Project > Settings > Environment Variables** if needed. Vite reads them during the build, so changing a value requires a new deployment to take effect.

### Demo deployment (default)

No `VITE_*` environment variables are required. Both localhost and deployed builds start in demo mode with the same starter records; demo records and edits live in each visitor's browser storage and are not shared between users or backed up by a server. Do not use demo mode for real student records.

### Optional backend API support

If you want users (or yourself) to be able to switch manually to **Use backend API** in **Settings** on the deployed site, set:

```text
VITE_API_BASE_URL=https://YOUR-API-HOST.example.com/api
```

Replace the example URL with the public HTTPS base URL of your API. The app still starts in demo mode by default until you manually choose **Use backend API** in **Settings**. The server must allow browser requests from your Vercel site through CORS (`FRONTEND_ORIGIN`). You can set different API URLs for Preview and Production. Vercel documents environment setup in [Managing Environment Variables](https://vercel.com/docs/environment-variables/managing-environment-variables).

## 6. Connect a future backend

The frontend sends requests to the centralized collection paths below. It loads all module collections when the app starts. Collection `GET` responses must be a JSON array, `{ "records": [...] }`, `{ "items": [...] }`, or the documented `{ "success": true, "data": [...] }` wrapper. Mutation responses may use `{ "success": true, "data": { ...record } }`; an empty `204` response is accepted for deletes.

| Module | Collection | Item ID field | Operations |
|---|---|---|---|
| Departments | `/departments` | `dept_id` | GET, POST, PUT, DELETE |
| Students | `/students` | `student_id` | GET, POST, PUT, DELETE |
| Faculty | `/faculty` | `faculty_id` | GET, POST, PUT, DELETE |
| Courses | `/courses` | `course_id` | GET, POST, PUT, DELETE |
| Subjects | `/subjects` | `subject_id` | GET, POST, PUT, DELETE |
| Classrooms | `/classrooms` | `CLASS_ID` | GET, POST, PUT, DELETE |
| Enrollment | `/enrollments` | `enrollment_id` | GET, POST, PUT, DELETE |
| Fees | `/fees` | `fees_id` | GET, POST, PUT, DELETE |
| Examinations | `/examinations` | `exam_id` | GET, POST, PUT, DELETE |
| Results | `/results` | `result_id` | GET, POST, PUT, DELETE |
| Library | `/library` | `issue_id` | GET, POST, PUT, DELETE |
| Attendance | `/attendance` | `attendance_id` | GET, POST, PUT, DELETE |
| Assignments | `/assignments` | `assignment_id` | GET, POST, PUT, DELETE |
| Hostel | `/hostels` | `hostel_id` | GET, POST, PUT, DELETE |

Requests use `POST` on a collection, `PUT` on `/<item-id>`, and `DELETE` on `/<item-id>`. The SQL reference is in `_source/database/schema.sql`, and the route list is in `_source/docs/API_ENDPOINTS.md`.

For real student data, the backend must provide authentication and authorization, validate every request, enforce database constraints, and use HTTPS. The frontend has no login system and cannot protect data by itself. Keep database credentials and private API secrets on the backend; never put them in `VITE_*` variables or browser code. Configure CORS on the backend for the exact Vercel site origins you use.

## 7. After the first deployment

- Open the generated Vercel URL and check the dashboard, a management route, browser refresh on that route, and the 404 page.
- For backend mode, check that the browser's Network panel shows successful API requests and that the API permits the Vercel origin.
- Future pushes to the connected Git branch trigger Vercel builds and deployments. Pull requests and non-production branches can use Preview deployments. See [Vercel Git deployments](https://vercel.com/docs/git).

This guide documents the deployment steps only. No GitHub push or Vercel deployment has been performed as part of this preparation.


---

# Part 2: Django Backend Deployment on AWS EC2

> All original Vercel frontend deployment instructions above remain unchanged. Use this section to deploy the existing `django_backend/` application alongside the Vercel frontend.

## 8. Backend Deployment on AWS EC2 (Ubuntu 24.04 LTS)

1. Launch an **Ubuntu 24.04 LTS** instance (`t3.small` or `t2.micro` for testing).
2. Configure **Security Group** inbound rules:
   - **SSH (22):** Your IP only (`My IP`).
   - **HTTP (80):** `0.0.0.0/0` (Certbot verification and HTTPS redirect).
   - **HTTPS (443):** `0.0.0.0/0`.
   - Do **not** expose Gunicorn (`8000`) or MySQL (`3306`) publicly.
3. Install system dependencies, clone the repo, and set up the virtual environment:
   ```bash
   sudo apt update && sudo apt upgrade -y
   sudo apt install -y python3 python3-venv python3-pip git nginx pkg-config default-libmysqlclient-dev build-essential
   git clone https://github.com/gharatveera5/Student-Management-System-1.git
   cd Student-Management-System-1
   python3 -m venv .venv
   source .venv/bin/activate
   pip install --upgrade pip
   pip install -r requirements.txt
   ```
4. Collect static files and start Gunicorn via `systemd` (`/etc/systemd/system/campusflow.service`) and Nginx (`/etc/nginx/sites-available/campusflow`) as detailed in [AWS_EC2_DEPLOYMENT.md](./AWS_EC2_DEPLOYMENT.md).

## 9. MySQL Database Configuration

- Configure MySQL credentials in `.env` on the EC2 server (never commit `.env`):
  ```dotenv
  DB_NAME=SMS
  DB_USER=<mysql_user>
  DB_PASSWORD=<mysql_password>
  DB_HOST=<mysql_host_or_rds_endpoint>
  DB_PORT=3306
  ```
- Back up the existing `SMS` database before running migrations:
  ```bash
  mysqldump -h <db_host> -u <db_user> -p SMS > sms_backup.sql
  python django_backend/manage.py migrate
  ```
- All 14 `sms_api` models use `managed = False`, so Django will **not** alter, drop, or overwrite existing `SMS` tables.

## 10. Frontend-to-Backend API Connection

In **Vercel Project Settings → Environment Variables**, set:
- `VITE_API_BASE_URL=https://api.your-domain.com/api/v1`
- `VITE_GOOGLE_CLIENT_ID=<your-google-client-id>.apps.googleusercontent.com`

Redeploy the frontend after updating environment variables. On the backend `.env`, set `FRONTEND_ORIGIN=https://your-frontend-domain.com` (exact origin, no trailing slash); `CORS_ALLOW_CREDENTIALS = True` is already configured.

## 11. Google OAuth Production Configuration

1. Open Google Cloud Console → **Google Auth Platform → Clients → Web Application**.
2. Add your production frontend origin (`https://your-frontend-domain.com`) to **Authorized JavaScript origins**.
3. Set `GOOGLE_CLIENT_ID` on EC2 `.env` and `VITE_GOOGLE_CLIENT_ID` on Vercel to the same Web Application Client ID.
4. Never expose a Google client secret in `VITE_*` variables.

## 12. HTTPS and Production Environment Variables

Install Certbot and enable HTTPS on Nginx:
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d api.your-domain.com
```

Required backend production `.env` variables:
```dotenv
DJANGO_SECRET_KEY=<strong-random-secret>
DJANGO_DEBUG=False
DJANGO_ALLOWED_HOSTS=api.your-domain.com
FRONTEND_ORIGIN=https://your-frontend-domain.com
GOOGLE_CLIENT_ID=<your-google-client-id>.apps.googleusercontent.com
JWT_ACCESS_TOKEN_LIFETIME_MINUTES=15
JWT_REFRESH_TOKEN_LIFETIME_DAYS=7
JWT_COOKIE_SECURE=True
JWT_COOKIE_SAMESITE=Lax
```
