# CampusFlow College Management Demo

## Requirements

- Node.js 22.12+ (required by the one-command frontend/backend launcher)

## Run the demo

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` (PowerShell: `Copy-Item .env.example .env`). The included values configure the local API URL, backend mode, and CORS origin.
3. Start the frontend and API together:
   ```bash
   npm run dev:all
   ```
4. Open the frontend URL printed by Vite (usually `http://localhost:5173`). The API runs at `http://localhost:5000/api` and creates its SQLite database on first startup.

You can also run `npm run server` and `npm run dev` in separate terminals. SQLite data is stored in `backend/data/campusflow.sqlite` and remains between restarts. Starter records are inserted only when their IDs are missing, so edits are preserved.

The API allows local Vite origins by default. For another frontend origin, set `FRONTEND_ORIGIN` to a comma-separated list before starting the server. Set `DATABASE_FILE` to use a different SQLite file path.

The demo starts with 25 students across five departments, seven courses, 12 faculty members, and 75 attendance entries. Dashboard cards and charts use collections loaded from the database. All dashboard collections support persistent CRUD so the existing sections remain usable.

## Deployment

The frontend can be deployed separately, but the API must run on a Node host with a persistent disk for SQLite. Set `VITE_USE_SEED_DATA=false` and set `VITE_API_BASE_URL` to the public API base URL ending in `/api` in the frontend build environment. Set the backend's `FRONTEND_ORIGIN` to the frontend origin. Keep secrets on the backend; Vite exposes `VITE_*` values in browser code.

## Features

- React + Vite responsive dashboard; the existing UI is unchanged.
- Departments, students, faculty, courses, attendance, and the other existing management collections.
- Add, edit, delete, search, CSV export, and JSON backup.
- SQLite persistence for demo records.

## Demo scope

This is a local college demo backed by SQLite. It does not connect to MySQL and does not include authentication. The API supports the dashboard's existing CRUD screens.
