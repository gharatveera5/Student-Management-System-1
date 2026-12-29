# Database Setup Guide (MySQL)

This project configures Django (`django_backend/`) to connect to an existing MySQL `SMS` database using `django.db.backends.mysql` and `mysqlclient`.

## 1. MySQL Prerequisites

- Local MySQL server (e.g., MySQL 8.0) or managed cloud MySQL instance.
- Existing `SMS` database containing the 14 tables defined in `_source/database/schema.sql`.

## 2. Environment Variables (`.env`)

Copy placeholders from `.env.example` into `.env` (never commit `.env`):

```dotenv
DB_NAME=SMS
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_HOST=127.0.0.1
DB_PORT=3306
```

## 3. Existing Schema Mapping (`django_backend/sms_api/models.py`)

All 14 tables from `_source/database/schema.sql` are mapped with **`managed = False`** so Django preserves existing table names, column names, types, primary keys, foreign keys, and constraints without altering or dropping them:

`DEPARTMENT`, `student`, `faculty`, `COURSE`, `subjects`, `CLASSROOM`, `enrollment`, `fees`, `Examination`, `Result`, `Library`, `Attendance`, `Assignment`, `Hostel`.

## 4. Django Database Configuration (`django_backend/config/settings.py`)

- `ENGINE`: `django.db.backends.mysql`
- `CONN_MAX_AGE`: `60` (env `DB_CONN_MAX_AGE`)
- `CONN_HEALTH_CHECKS`: `True`
- `OPTIONS`: `charset: 'utf8mb4'`, `init_command: "SET sql_mode='STRICT_TRANS_TABLES'"`, `connect_timeout: 5`.

## 5. Connection Verification

Run a safe read-only check from the project root:

```powershell
python django_backend/manage.py check
python django_backend/manage.py shell -c "from django.db import connection; c = connection.cursor(); c.execute('SELECT 1'); print(c.fetchone())"
```

HTTP health check endpoint:

```http
GET /api/v1/health/
```

Returns `200 OK` (`{"success": true, "data": {"status": "ok", "database": "mysql"}}`) or `503 Service Unavailable` without exposing credentials or tracebacks.

## 6. Migrations & Backup Precautions

- Back up the `SMS` database before running any migrations (`mysqldump -u <user> -p SMS > sms_backup.sql`).
- Running `python django_backend/manage.py migrate` creates **only** Django's system tables (`auth_*`, `contenttypes`, `sessions`, `admin`, `token_blacklist_*`). Because all 14 `sms_api` models have `managed = False`, Django will **not** modify, drop, or overwrite the 14 existing `SMS` tables.
