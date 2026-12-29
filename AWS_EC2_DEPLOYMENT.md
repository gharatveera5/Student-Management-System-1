# AWS EC2 Django Backend Deployment Guide

> **Deployment Status:** **NOT YET DEPLOYED** — No AWS account, EC2 instance, or SSH credentials are configured in this environment. Follow the steps below to deploy the existing `django_backend/` application to an Ubuntu LTS EC2 instance.

---

## A. Deployment Preparation (Local Checklist)
- `requirements.txt` includes `gunicorn>=23.0`, `Django`, `djangorestframework`, `djangorestframework-simplejwt`, `django-cors-headers`, `mysqlclient`, `python-dotenv`, `google-auth`, and `requests`.
- `django_backend/config/settings.py` sets `STATIC_ROOT = BASE_DIR / 'staticfiles'`, reads secrets from `.env`, disables `DEBUG` when `DJANGO_DEBUG=False`, and enables `JWT_COOKIE_SECURE=True` automatically when `DEBUG=False`.
- `.env` is ignored by `.gitignore` — never commit credentials or SSH keys.

## B. AWS EC2 Instance & Security Group
1. Launch an **Ubuntu 24.04 LTS** instance (`t3.small` or `t2.micro` for testing).
2. Configure the **Security Group** inbound rules:
   - **SSH (22):** Your IP only (`My IP`).
   - **HTTP (80):** `0.0.0.0/0` (for Certbot verification and HTTPS redirect).
   - **HTTPS (443):** `0.0.0.0/0`.
   - Do **not** expose port `8000` (Gunicorn stays internal behind Nginx) or port `3306` publicly.
3. Keep your `.pem` SSH key private (`chmod 400 your-key.pem`). Never commit or share it.

## C. Server Setup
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

Create `.env` in the repository root with production values:
```dotenv
DJANGO_SECRET_KEY=<generate-strong-random-key>
DJANGO_DEBUG=False
DJANGO_ALLOWED_HOSTS=api.your-domain.com,<ec2-public-ip>
FRONTEND_ORIGIN=https://your-frontend-domain.com

DB_NAME=SMS
DB_USER=<mysql_user>
DB_PASSWORD=<mysql_password>
DB_HOST=<mysql_host_or_rds_endpoint>
DB_PORT=3306

GOOGLE_CLIENT_ID=<your-google-client-id>.apps.googleusercontent.com
JWT_ACCESS_TOKEN_LIFETIME_MINUTES=15
JWT_REFRESH_TOKEN_LIFETIME_DAYS=7
JWT_COOKIE_SECURE=True
JWT_COOKIE_SAMESITE=Lax
```

## D. Django Production Setup
```bash
source .venv/bin/activate
python django_backend/manage.py check
python django_backend/manage.py collectstatic --noinput

# Back up MySQL first, then run Django system migrations only (14 SMS models are managed=False)
mysqldump -h <db_host> -u <db_user> -p SMS > sms_backup.sql
python django_backend/manage.py migrate
```

### Gunicorn systemd Service (`/etc/systemd/system/campusflow.service`)
```ini
[Unit]
Description=CampusFlow Django Backend (Gunicorn)
After=network.target

[Service]
User=ubuntu
Group=www-data
WorkingDirectory=/home/ubuntu/Student-Management-System-1/django_backend
EnvironmentFile=/home/ubuntu/Student-Management-System-1/.env
ExecStart=/home/ubuntu/Student-Management-System-1/.venv/bin/gunicorn \
    --workers 3 \
    --bind unix:/run/campusflow.sock \
    config.wsgi:application
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

Enable and start Gunicorn:
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now campusflow
sudo systemctl status campusflow
```

### Nginx Reverse Proxy (`/etc/nginx/sites-available/campusflow`)
```nginx
server {
    listen 80;
    server_name api.your-domain.com;

    location /static/ {
        alias /home/ubuntu/Student-Management-System-1/django_backend/staticfiles/;
    }

    location / {
        include proxy_params;
        proxy_pass http://unix:/run/campusflow.sock;
    }
}
```

Enable Nginx config:
```bash
sudo ln -s /etc/nginx/sites-available/campusflow /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## E. Domain, HTTPS & Google OAuth
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d api.your-domain.com
```
- Confirm `FRONTEND_ORIGIN` in `.env` matches your deployed frontend origin (no trailing slash).
- In Google Cloud Console → **OAuth 2.0 Client ID (Web Application)**, add your production frontend origin (`https://your-frontend-domain.com`) to **Authorized JavaScript origins**.

## F. Frontend Integration
In your frontend host (e.g., Vercel Project Settings → Environment Variables), set:
- `VITE_API_BASE_URL=https://api.your-domain.com/api/v1`
- `VITE_GOOGLE_CLIENT_ID=<your-google-client-id>.apps.googleusercontent.com`
Then redeploy the frontend.

## G. Deployment Verification Commands
```bash
# Check services
sudo systemctl status campusflow nginx

# Test health endpoint
curl -i https://api.your-domain.com/api/v1/health/

# Inspect logs
sudo journalctl -u campusflow -n 50 --no-pager
sudo tail -n 50 /var/log/nginx/error.log

# Verify auto-restart after reboot
sudo systemctl is-enabled campusflow nginx
```
- Test Google Login, `GET /api/v1/auth/me/`, `POST /api/v1/auth/token/refresh/`, and `POST /api/v1/auth/logout/` from the live frontend.

## H. Final Deliverables Status
1. **EC2 instance details:** Pending user AWS provisioning.
2. **Live backend URL:** Not yet deployed.
3. **Implemented API endpoint URLs:** `/api/v1/health/`, `/api/v1/auth/google/`, `/api/v1/auth/token/refresh/`, `/api/v1/auth/token/verify/`, `/api/v1/auth/logout/`, `/api/v1/auth/me/`.
4. **Gunicorn & Nginx configs:** Ready above in Section D.
5. **Database connection status:** Local MySQL requires `DB_PASSWORD` in `.env`; production RDS/MySQL pending provisioning.
6. **Frontend integration status:** Ready (`VITE_API_BASE_URL` + `VITE_GOOGLE_CLIENT_ID` configured via env vars).
7. **HTTPS status:** Pending domain & Certbot setup on EC2.
8. **Deployment verification results:** Local Django check & mocked auth tests pass (`10/10`); live EC2 verification not yet executed.
