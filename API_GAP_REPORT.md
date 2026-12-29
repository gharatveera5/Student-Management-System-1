# API Gap Report

> **Scope:** Consolidated gaps, inconsistencies, incomplete CRUD coverage, missing relationship operations, security exposures, and unresolved schema issues identified across the frontend (`src/`), demo backend (`backend/`), and reference SQL schema (`_source/database/schema.sql`).

---

## 1. Missing Endpoints (`NOT IMPLEMENTED`)

- **Authentication & Session:** `/api/v1/auth/login/`, `/api/v1/auth/token/refresh/`, `/api/v1/auth/logout/`, `/api/v1/auth/me/` (no auth headers, tokens, or `401`/`403` handling in `src/api/client.js`).
- **Public Non-PII Summary:** `/api/v1/public/campus-summary/` (landing page currently triggers `loadAllRecords()` across all 14 tables including sensitive `faculty`, `fees`, `Result`, `Hostel`, and `student` PII).
- **Dashboard & Reporting:** `/api/v1/dashboard/summary/`, `/api/v1/reports/overview/`.
- **Global Search:** `/api/v1/search/?q=` (search is currently client-side over loaded arrays).
- **Workspace Backup / Atomic Import:** `/api/v1/workspace/backup/`, `/api/v1/workspace/import/` (currently browser Blob export and N+1 client-side `POST` migration loop).

---

## 2. Incomplete CRUD Operations

Across all 14 modules in `src/api/client.js` and `src/api/endpoints.js`:
- **Implemented in Frontend:** `GET` collection, `POST` create, `PUT` full update, `DELETE` remove.
- **Missing (`NOT IMPLEMENTED`):**
  - `GET /{id}/` single-record retrieval on all 14 resources.
  - `PATCH /{id}/` partial updates (e.g., toggling `fees_paid`, `Attendance.status`, `Assignment.status`, `Library.return_status`, `Hostel.hostel_status`, rescheduling `exam_date`).
  - Server-side `?search=`, `?ordering=`, `?page=`, `?page_size=`, and field filters (`?dept_id=` on `/students/`).

---

## 3. Missing Relationship Operations

- **Sub-Resource Retrieval (`NOT IMPLEMENTED`):**
  - `/api/v1/departments/{dept_id}/students/` and `/api/v1/departments/{dept_id}/faculty/`
  - `/api/v1/students/{student_id}/academic-profile/`
  - `/api/v1/examinations/{exam_id}/results/`
- **Foreign-Key Inputs:** All FK fields in `src/App.jsx` modals are plain `<input type="number" />` fields rather than relational dropdowns, and `src/recordValidation.js` does not verify FK existence client-side.
- **Referential Deletion Policy:** `_source/database/schema.sql` omits `ON DELETE` clauses on all foreign keys; deleting parent rows (`DEPARTMENT`, `student`, `faculty`, `COURSE`, `subjects`, `Examination`) with children requires an explicit `PROTECT` (`409 Conflict`) or cascade strategy.

---

## 4. Frontend Features Without Database / API Coverage

| Feature | Location | Gap |
|---|---|---|
| Admin Login & Register | `AdminAccessPage` (`src/App.jsx`) | Placeholder UI; no user, role, session, or token tables in `schema.sql`. |
| Topbar Profile Identity | `.profile` (`src/App.jsx`) | Hardcoded `"Account access not configured"`. |
| Notifications Dialog | `utilityModal === 'notifications'` (`src/App.jsx`) | Static empty state; no `notifications` table. |
| Announcements Bulletin | `announcements-panel` (`src/App.jsx`) | Static empty state; no `announcements` table. |
| Persistent Activity Log | `activity-panel` (`src/App.jsx`) | Ephemeral React state in memory; no `activity_log`/`audit_log` table. |
| Life Across Campus Zones | `#campus-spaces` (`src/App.jsx`) | Static hardcoded cards; no backing table. |

---

## 5. DRF Protocol & Compatibility Inconsistencies

1. **Trailing Slashes:** `src/api/endpoints.js` generates URLs **without** trailing slashes (`/students`, `/students/1001`); DRF `DefaultRouter` defaults to trailing slashes (`trailing_slash=False` or frontend update required).
2. **Pagination Envelope:** `getCollection` (`src/api/client.js`) only accepts `Array`, `{ records: [...] }`, or `{ items: [...] }` — standard DRF `{ count, next, previous, results: [...] }` will throw an error unless adapted.
3. **Error Format:** `src/api/client.js` reads `body.message || body.error`, whereas DRF defaults to `{ detail: "..." }` or field-level error dictionaries.
4. **Client-Supplied Primary Keys:** Forms require manual PK entry (`student_id`, `dept_id`, etc.) and `schema.sql` has no `AUTO_INCREMENT`.
5. **Exact Mixed-Case Keys:** Frontend expects verbatim mixed/uppercase JSON field names (`CLASS_ID`, `COURSE_CODE`, `course_Name`, `student_Fname`, `Student_department`, `Grade`, etc.).

---

## 6. Unresolved Schema Issues & Duplicate Definitions

1. **`COURSE.course_Name` Length (`VARCHAR(10)`):** Too short for `backend/seedData.js` values (`'BSc Computer'` [12], `'BTech Civil'` [11], `'Data Science'` [12], `'Cyber Security'` [14]).
2. **Short Denormalized Name Columns:** `enrollment.student_name` and `fees.student_name` are `VARCHAR(20)` while `student.name` is `VARCHAR(50)`.
3. **Missing SQL Columns Used in App/Seed:** `student.status` (used by `Dashboard`, `CampusTourLanding`, `backend/seedData.js`) and `Attendance.course_id` (`backend/seedData.js`) do not exist in `schema.sql`.
4. **Unused SQL Column:** `DEPARTMENT.student_name` exists in `schema.sql` but is unused in frontend forms and seed data.
5. **Boolean vs String (`fees_paid`):** `enrollment` and `fees` use `BOOL` in SQL vs `'Yes'`/`'No'` strings in frontend forms.
6. **Phone / Numeric Type Mismatches:** `student.phone` and `faculty.phone` are `BIGINT` in SQL vs `<input type="tel">` strings in frontend; `student.phone` is `UNIQUE` while `faculty.phone` is not.
7. **Precision & Defaults:** `Result.marks_obtained` is `DECIMAL` without `(p,s)` (defaults to integer truncation in MySQL); `Library.fine` is `VARCHAR(200)`; `fees.amount` is `INT` with arbitrary `DEFAULT 101010`.
8. **Unusual Cardinality Constraints:** `subjects` requires `student_id NOT NULL` alongside `UNIQUE(subject_name)`, and `CLASSROOM` requires `student_id NOT NULL` alongside `UNIQUE(ROOM_NUMBER)`, preventing multiple students from sharing a subject name or room number.
9. **Duplicate / Denormalized Text Fields:** `subjects` (`student_name`, `faculty_name`), `CLASSROOM.COURSE_NAME`, `enrollment.student_name`, `fees` (`student_name`, `course_name`), `Result` (`student_Fname`, `student_Lname`, `Student_department`, `Subject_name`), `COURSE.INSTRUCTOR_NAME`, and `DEPARTMENT.hod_name` duplicate parent data without FK enforcement.
10. **Validation Enforced Only in Frontend:** `Library.due_date >= issue_date`, `Assignment.submission_date >= assigned_date`, `Examination.passing_marks <= total_marks` and `total_marks > 0`, `Result.marks_obtained <= max_marks`, and non-negative checks on `DEPARTMENT.budget`, `DEPARTMENT.total_faculty`, `faculty.salary`, `fees.amount`, `Result.marks_obtained`/`max_marks`, and `subjects.marks`.
11. **Duplicate Endpoint Doc Reference:** `_source/docs/API_ENDPOINTS.md` documents the older `/api/*` Express/SQLite contract, while this root `API_ENDPOINTS.md` documents the `/api/v1/` DRF specification.
