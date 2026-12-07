# Student Management System (Frontend Only)

## Requirements
- Node.js 18+ (recommended current LTS)
- VS Code (optional)

## Run the project
1. Extract `sms-frontend.zip`.
2. Open the `sms-frontend` folder in VS Code.
3. Open Terminal > New Terminal.
4. Run:
   ```bash
   npm install
   npm run dev
   ```
5. Open the local URL printed in the terminal (usually http://localhost:5173).

## Features
- React + Vite responsive dashboard.
- Modules based on your SQL tables: Department, Student, Faculty, Course, Subjects, Classroom, Enrollment, Fees, Examination, Result, Library, Attendance, Assignment and Hostel.
- Add, edit, delete and search records.
- Export each module's visible records to CSV.
- Demo data for students, departments, faculty and courses.
- Records are stored in browser LocalStorage.

## Important
This is a frontend-only demonstration. It does not connect to MySQL and does not use a backend or APIs. Foreign-key values are entered manually; SQL constraints are not enforced in the browser. Data is saved only in the current browser on this device. Clearing browser site data will remove it.
