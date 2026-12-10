# Student Management System (Frontend Only)

## Requirements
- Node.js 20.19+ or 22.12+ (required by Vite 8)
- VS Code (optional)

## Run the project
1. Extract `sms-frontend.zip`.
2. Open the `sms-frontend` folder in VS Code.
3. Open Terminal > New Terminal.
4. Copy `.env.example` to `.env.local` to start with demo records. Set `VITE_USE_SEED_DATA=true` for the demo store, or `false` to load data from the backend API configured by `VITE_API_BASE_URL`.
5. Run:
   ```bash
   npm install
   npm run dev
   ```
6. Open the local URL printed in the terminal (usually http://localhost:5173).

## Deploy to Vercel
Import this repository into Vercel and keep the project root set to the repository root. The included `vercel.json` runs `npm ci`, builds with `npm run build`, and serves the generated `dist` directory. Use Node.js 20.19+ or 22.12+ in the Vercel project settings.

Set `VITE_USE_SEED_DATA` and `VITE_API_BASE_URL` in Vercel's Environment Variables. Use `VITE_USE_SEED_DATA=true` only for a demo deployment. Set it to `false` for a backend deployment and point `VITE_API_BASE_URL` to the API base URL. Vite exposes these values in browser code, so only put public configuration there; never put secrets in `VITE_*` variables. When seed data is disabled, the app uses the API and displays backend errors or empty states without falling back to demo records.

## Features
- React + Vite responsive dashboard.
- Modules based on your SQL tables: Department, Student, Faculty, Course, Subjects, Classroom, Enrollment, Fees, Examination, Result, Library, Attendance, Assignment and Hostel.
- Add, edit, delete and search records.
- Export each module's visible records to CSV.
- Optional sample data for students, departments, faculty and courses.
- Browser LocalStorage is used only in seed-data mode; backend mode reads and writes through the configured API.

## Important
This repository contains the frontend only; it does not include a backend server or connect directly to MySQL. In seed-data mode, sample records and changes are saved only in the current browser. In backend mode, configure a compatible API server and its CORS policy. Foreign-key values are entered manually, and database constraints remain the backend's responsibility.
