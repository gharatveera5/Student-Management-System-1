# API Requirements Specification

> **Project:** CampusFlow — Student Management System (Frontend)  
> **Scope:** Verified read-only analysis of existing frontend pages, components, user actions, associated database tables (`_source/database/schema.sql`), and required `/api/v1/` endpoints.  
> **Status Labels:** `EXISTING IN FRONTEND` (path/method already wired under `VITE_API_BASE_URL` in `src/api/endpoints.js` and `src/api/client.js`, documented under `/api/v1/`) | `NOT IMPLEMENTED` (proposed endpoint not yet implemented in the frontend or demo backend).

---

## 1. Existing API Configuration & Data Layer

- **Base URL:** `src/config.js` — `API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/+$/, '')`
- **Endpoint Registry:** `src/api/endpoints.js` — `API_ENDPOINTS` maps 14 module keys to collection paths and primary key fields (`collectionUrl`, `recordUrl`, `recordIdField`).
- **HTTP Client:** `src/api/client.js` — `fetch`-based wrapper (`request`, `getCollection`, `createRecord`, `updateRecord`, `deleteRecord`).
  - Sends `Accept: application/json` and `Content-Type: application/json` (when `body` is present).
  - Unwraps `body.data` when present; reads `body.message || body.error` on non-`2xx` responses.
  - `getCollection` accepts an `Array`, `{ records: [...] }`, or `{ items: [...] }`.
- **Mode Switch:** `src/data/records.js` — `SEED_DATA_ENABLED` defaults to `true` (`localStorage.getItem('sms_data_source') !== 'backend'`).
  - **Demo mode:** Reads/writes `localStorage` seeded from `src/data/seedData.js` (re-exporting `backend/seedData.js`).
  - **Backend mode:** Loads all 14 collections in parallel via `Promise.allSettled` and runs a one-time client-side migration (`sms_seed_records_migrated_to_api_v1`) that `POST`s missing `localStorage` records.
- **Validation & Normalization:** `src/recordValidation.js` — `validateRecord` and `normalizeRecord`.
  - Omits empty/null optional fields on `POST`/`PUT`.
  - Coerces `number` inputs with `Number(value)` and trims string inputs.
- **Dashboard Aggregation:** `src/data/dashboard.js` — `getAttendanceTrend(records, maxPoints = 7)` and `getDashboardData(records)`.

---

## 2. Frontend Page Inventory & Requirements

Routing is handled client-side via `window.history.pushState` / `popstate` (`src/App.jsx`: `staticRoutes`, `modules`, `resolvePath`).

| Route(s) | Page / View | Component (`src/App.jsx`) | Associated DB Table(s) | Primary API Requirements |
|---|---|---|---|---|
| `/`, `/index.html` | Public Landing Page | `CampusTourLanding` | `DEPARTMENT`, `student`, `faculty`, `COURSE`, `Attendance` | Public non-PII summary (`GET /api/v1/public/campus-summary/` — `NOT IMPLEMENTED`); currently triggers `loadAllRecords()` across all 14 collections |
| `/login` | Admin Login Notice | `AdminAccessPage` (`mode="login"`) | None in `schema.sql` (requires Django auth tables) | `POST /api/v1/auth/login/` (`NOT IMPLEMENTED`) |
| `/register` | Registration Notice | `AdminAccessPage` (`mode="register"`) | None in `schema.sql` | Placeholder UI stating accounts are not open for public creation; no self-registration endpoint proposed |
| `/dashboard` | Admin Dashboard | `Dashboard` | `student`, `faculty`, `COURSE`, `DEPARTMENT`, `Attendance`, `Examination`, `Assignment` | `GET /api/v1/dashboard/summary/` (`NOT IMPLEMENTED`), `POST /api/v1/students/` (`EXISTING IN FRONTEND`) via `+ Add student` |
| `/departments` | Departments Management | `ModulePage` (`key="department"`) | `DEPARTMENT` (reads `student`, `faculty` for gallery counts) | Full CRUD on `/api/v1/departments/` (`GET`/`POST`/`PUT`/`DELETE` `EXISTING`; detail/`PATCH`/sub-resources `NOT IMPLEMENTED`) |
| `/students` | Students Management | `ModulePage` (`key="student"`) | `student` (reads `DEPARTMENT` for filter dropdown) | Full CRUD on `/api/v1/students/` (`GET`/`POST`/`PUT`/`DELETE` `EXISTING`; `?dept_id=`/detail/`PATCH`/`academic-profile` `NOT IMPLEMENTED`) |
| `/faculty` | Faculty Management | `ModulePage` (`key="faculty"`) | `faculty` | Full CRUD on `/api/v1/faculty/` |
| `/courses` | Courses Management | `ModulePage` (`key="course"`) | `COURSE` | Full CRUD on `/api/v1/courses/` |
| `/subjects` | Subjects Management | `ModulePage` (`key="subjects"`) | `subjects` | Full CRUD on `/api/v1/subjects/` |
| `/classrooms` | Classrooms Management | `ModulePage` (`key="classroom"`) | `CLASSROOM` | Full CRUD on `/api/v1/classrooms/` |
| `/enrollments` | Enrollment Management | `ModulePage` (`key="enrollment"`) | `enrollment` | Full CRUD on `/api/v1/enrollments/` |
| `/fees` | Fees Management | `ModulePage` (`key="fees"`) | `fees` | Full CRUD on `/api/v1/fees/` |
| `/examinations` | Examinations Management | `ModulePage` (`key="examination"`) | `Examination` | Full CRUD on `/api/v1/examinations/` |
| `/results` | Results Management | `ModulePage` (`key="result"`) | `Result` | Full CRUD on `/api/v1/results/` |
| `/library` | Library Management | `ModulePage` (`key="library"`) | `Library` | Full CRUD on `/api/v1/library/` |
| `/attendance` | Attendance Management | `ModulePage` (`key="attendance"`) | `Attendance` | Full CRUD on `/api/v1/attendance/` |
| `/assignments` | Assignments Management | `ModulePage` (`key="assignment"`) | `Assignment` | Full CRUD on `/api/v1/assignments/` |
| `/hostels` | Hostel Management | `ModulePage` (`key="hostel"`) | `Hostel` | Full CRUD on `/api/v1/hostels/` |
| Any unmatched path | 404 Not Found | `NotFound` | None | None |
| Runtime crash | Error Boundary | `AppErrorBoundary` (`src/main.jsx`) | None | None |

---

## 3. Component Inventory

### 3.1 Application & Shell Components
- `AppErrorBoundary` (`src/main.jsx`) — Catches render errors and offers navigation to `/login`.
- `App` (`src/App.jsx`) — Root router, state store (`data`, `loading`, `loadErrors`, `activity`), sidebar, topbar global search (`submitSearch`), profile menu (`profileOpen`), notification bell modal, CRUD form modal (`save`), and utility modal (`settings` / `notifications`).
- `CampusTourLanding` (`src/App.jsx`) — Public landing page: navigation, hero, `#ct-stats`, 6 feature cards, `#academics` (Departments & Programs), `#community` (`ScrollStack`), `#campus-spaces` (static showcase cards), `.ct-dashboard-preview` (`SimpleGraph`, bar chart, recent attendance, recent students), About/Why/CTA/Contact, Footer, and `demoOpen` preview modal.
- `AdminAccessPage` (`src/App.jsx`) — Placeholder access notice page for `/login` and `/register` (no form inputs).
- `Dashboard` (`src/App.jsx`) — `hero-welcome` (`LightRays`, `+ Add student`), 4 clickable KPI cards, Enrollment by department bar chart, Recorded attendance breakdown + `SimpleGraph`, session-local Recent activity log, Student overview table (`latestStudents`), Upcoming deadlines list, and static Announcements empty panel.
- `ModulePage` (`src/App.jsx`) — Generic CRUD view for all 14 modules: `+ Add` button, record count, search input, `departmentFilter` `<select>` (`student` only), `Export CSV` button, dynamic table with Edit/Delete buttons, and `department` photo card gallery (`dept-photo-grid`).
- `LoadingState`, `ErrorState`, `Footer`, `NotFound` (`src/App.jsx`) — Reusable status, retry, footer data-mode indicator, and 404 views.

### 3.2 Visual / Presentational Components (`src/components/`)
- `CampusFlowLogo`, `DepartmentCrest`, `CampusCrestSeal` (`src/components/CampusLogos.jsx`) — Pure SVG marks (no API dependency).
- `SimpleGraph` (`src/components/SimpleGraph.jsx`) — Renders `[{ label, value }]` produced by `getAttendanceTrend(data)`.
- `ScrollStack`, `ScrollStackItem` (`src/components/ScrollStack.jsx`) — Layout container wrapping landing community cards displaying live entity counts.
- `MaskedHeading` (`src/components/MaskedHeading.jsx`), `LiquidEther` (`src/components/LiquidEther.jsx`), `ColorBends` (`src/components/ColorBends.jsx`), `LightRays` (`src/components/LightRays.jsx`) — Pure visual/WebGL components (no API dependency).

---

## 4. User Action → Database Table → Required API Endpoint Mapping

| Page / Area | Component | User Action | DB Table(s) | Required API Endpoint & Status |
|---|---|---|---|---|
| Global Chrome | `App` (`useEffect`, `retryLoad`) | Initial load / Retry sync in Backend mode | All 14 `SMS` tables | 14 parallel `GET /api/v1/<collection>/` (`EXISTING IN FRONTEND` under `/api/`) |
| Global Chrome | `App` / `loadAllRecords` | One-time seed migration on first Backend switch | All 14 `SMS` tables | Currently `POST` per missing record; proposed `POST /api/v1/workspace/import/` (`NOT IMPLEMENTED`) |
| Global Chrome | `App` (`submitSearch`) | Global search across modules and records | All 14 `SMS` tables | Currently client-side; proposed `GET /api/v1/search/?q=` (`NOT IMPLEMENTED`) |
| Global Chrome | `App` (`profileOpen` / Topbar) | View authenticated user profile / logout | Django `auth_user` / token tables | `GET /api/v1/auth/me/`, `POST /api/v1/auth/logout/` (`NOT IMPLEMENTED`) |
| Global Chrome | `App` (`utilityModal === 'settings'`) | Toggle `Use demo data` / `Use backend API` | None (`localStorage`) | Client-side only (`localStorage.sms_data_source`) |
| Global Chrome | `App` (`exportBackup`) | Download JSON backup of all collections | All 14 `SMS` tables | Currently client-side Blob; proposed `GET /api/v1/workspace/backup/` (`NOT IMPLEMENTED`) |
| Global Chrome | `App` (`utilityModal === 'notifications'`) | Open Notifications dialog | None in `schema.sql` | Unmapped placeholder UI |
| Sidebar | `App` (`Reports` button) | Navigate to `/dashboard#analytics-section` | `DEPARTMENT`, `student`, `faculty`, `COURSE`, `enrollment`, `fees`, `Attendance`, `Result` | Currently scroll-only; proposed `GET /api/v1/reports/overview/` (`NOT IMPLEMENTED`) |
| Landing (`/`) | `CampusTourLanding` (`#ct-stats`, `#academics`, `#community`, `.ct-dashboard-preview`, `demoOpen`) | View public KPIs, departments, programs, attendance trend | `DEPARTMENT`, `student`, `faculty`, `COURSE`, `Attendance` | Currently `loadAllRecords()`; proposed `GET /api/v1/public/campus-summary/` (`NOT IMPLEMENTED`) |
| Landing (`/`) | `CampusTourLanding` (`#campus-spaces`) | View 5 static campus zone cards | None (static JSX) | None |
| Access (`/login`) | `AdminAccessPage` | Admin sign-in | Django `auth_user` / JWT tables | `POST /api/v1/auth/login/`, `POST /api/v1/auth/token/refresh/` (`NOT IMPLEMENTED`) |
| Dashboard (`/dashboard`) | `Dashboard` | View KPIs, enrollment chart, attendance breakdown/trend, recent students, upcoming deadlines | `student`, `faculty`, `COURSE`, `DEPARTMENT`, `Attendance`, `Examination`, `Assignment` | Proposed `GET /api/v1/dashboard/summary/` (`NOT IMPLEMENTED`) |
| Dashboard (`/dashboard`) | `Dashboard` (`+ Add student`) | Open student modal and create student | `student` (FK `DEPARTMENT`) | `POST /api/v1/students/` (`EXISTING IN FRONTEND`) |
| Dashboard (`/dashboard`) | `Dashboard` (`activity-panel`) | View Recent activity log | None in `schema.sql` | Ephemeral session state only (no persistent table) |
| Dashboard (`/dashboard`) | `Dashboard` (`announcements-panel`) | View Announcements bulletin | None in `schema.sql` | Unmapped static empty panel |
| All 14 Module Pages | `ModulePage` | View table records | Module's table | `GET /api/v1/<collection>/` (`EXISTING IN FRONTEND`) |
| All 14 Module Pages | `ModulePage` | View single record | Module's table | `GET /api/v1/<collection>/{id}/` (`NOT IMPLEMENTED`) |
| All 14 Module Pages | `ModulePage` (`+ Add` modal) | Create record | Module's table (+ FK parent checks) | `POST /api/v1/<collection>/` (`EXISTING IN FRONTEND`) |
| All 14 Module Pages | `ModulePage` (`Edit` icon / Dept card `Edit`) | Full update record | Module's table (+ FK parent checks) | `PUT /api/v1/<collection>/{id}/` (`EXISTING IN FRONTEND`) |
| All 14 Module Pages | `ModulePage` (partial updates) | Partial field update | Module's table | `PATCH /api/v1/<collection>/{id}/` (`NOT IMPLEMENTED`) |
| All 14 Module Pages | `ModulePage` (`Trash` icon) | Delete record (after `window.confirm`) | Module's table (+ FK child guard) | `DELETE /api/v1/<collection>/{id}/` (`EXISTING IN FRONTEND`) |
| All 14 Module Pages | `ModulePage` (`query` input) | Search module records | Module's table | Currently client-side; proposed `?search=` (`NOT IMPLEMENTED`) |
| Students (`/students`) | `ModulePage` (`departmentFilter`) | Filter students by department | `student`, `DEPARTMENT` | Currently client-side; proposed `GET /api/v1/students/?dept_id=` (`NOT IMPLEMENTED`) |
| All 14 Module Pages | `ModulePage` (`Export CSV`) | Export filtered table rows as CSV | Module's table | Client-side Blob export |
| Departments (`/departments`) | `ModulePage` (`dept-photo-grid`) | Display live student/faculty counts per dept card | `DEPARTMENT`, `student`, `faculty` | Proposed `?include_counts=true` & `GET /api/v1/departments/{dept_id}/students/` / `faculty/` (`NOT IMPLEMENTED`) |
