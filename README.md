# CampusFlow College Management Demo

## Requirements

- Node.js 22.12+ (required by the one-command frontend/backend launcher)

## Run the demo

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` (PowerShell: `Copy-Item .env.example .env`). The included values configure the optional API URL and CORS origin.
3. Start the frontend and API together:
   ```bash
   npm run dev:all
   ```
4. Open the frontend URL printed by Vite (usually `http://localhost:5173`). The API runs at `http://localhost:5000/api` and creates its SQLite database on first startup.

You can also run `npm run server` and `npm run dev` in separate terminals. SQLite data is stored in `backend/data/campusflow.sqlite` and remains between restarts. Starter records are inserted only when their IDs are missing, so edits are preserved.

The API allows local Vite origins by default. For another frontend origin, set `FRONTEND_ORIGIN` to a comma-separated list before starting the server. Set `DATABASE_FILE` to use a different SQLite file path.

The app starts in demo mode in both local and deployed builds, with 25 students across five departments, seven courses, 12 faculty members, and 75 attendance entries. Dashboard cards and charts use the active records. To change data source, open Settings and select **Use backend API** or **Use demo data**; your choice is saved in that browser. Demo edits are stored in browser storage. The SQLite API initializes with the same starter records and keeps database edits between restarts.

## Deployment

The frontend can be deployed separately. Demo mode works without a backend and is the default in local and deployed builds. If users manually switch to the backend in Settings, set `VITE_API_BASE_URL` to the public API base URL ending in `/api` at build time, run the API on a Node host with a persistent disk for SQLite, and set the backend's `FRONTEND_ORIGIN` to the frontend origin. Keep secrets on the backend; Vite exposes `VITE_*` values in browser code. The saved source choice is per browser origin, so local and deployed sites each retain their own manual choice.

## Features

- React + Vite responsive dashboard; the existing UI is unchanged.
- Departments, students, faculty, courses, attendance, and the other existing management collections.
- Add, edit, delete, search, CSV export, and JSON backup.
- SQLite persistence for demo records.

## Demo scope

This is a local college demo backed by SQLite. It does not connect to MySQL and does not include authentication. The API supports the dashboard's existing CRUD screens.
