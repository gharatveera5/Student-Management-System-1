# API Endpoints Specification (DRF-Compatible)

> **Base URL:** `/api/v1/`  
> **Note:** Existing frontend paths in `src/api/endpoints.js` currently omit trailing slashes under `VITE_API_BASE_URL` (default `http://localhost:5000/api`). For DRF compatibility, either configure routers with `trailing_slash=False` or update `src/api/endpoints.js` to append trailing slashes.  
> **Response & Error Compatibility:** `src/api/client.js` unwraps `body.data` if present, reads `body.message || body.error` on errors, and expects list payloads as `Array`, `{ records: [...] }`, or `{ items: [...] }`.

---

## Global Status Codes

| Status | Meaning |
|---|---|
| `200 OK` | Request succeeded (read, update, or delete with JSON body). |
| `201 Created` | Record created successfully. |
| `204 No Content` | Record deleted successfully (empty body supported by `client.js`). |
| `400 Bad Request` | Validation error, missing required field, or malformed JSON. |
| `401 Unauthorized` | Missing, invalid, or expired authentication credentials. |
| `403 Forbidden` | Authenticated user lacks required admin permission. |
| `404 Not Found` | Resource or record ID does not exist. |
| `409 Conflict` | Unique constraint violation, duplicate composite key, or FK delete conflict. |
| `500 Internal Server Error` | Unexpected server failure. |

---

## 1. Health Check

### `GET /api/v1/health/` — `EXISTING IN DEMO API` (`backend/server.js` at `/api/health`)
- **Purpose:** Readiness probe.
- **Auth / Permissions:** `AllowAny` (public).
- **Parameters:** None.
- **Response (`200 OK`):**
  ```json
  { "success": true, "data": { "status": "ok", "database": "sqlite" } }
  ```

---

## 2. Authentication & Session (`NOT IMPLEMENTED`)

> *Self-registration (`POST /api/v1/auth/register/`) is intentionally omitted because `/register` (`AdminAccessPage`) states public account creation is not available for the Admin Portal.*

| Method | Endpoint | Purpose | Required Fields | Auth / Permissions | Status Codes |
|---|---|---|---|---|---|
| `POST` | `/api/v1/auth/login/` | Authenticate admin and issue JWT tokens | `username`, `password` | `AllowAny` | `200`, `400`, `401`, `403` |
| `POST` | `/api/v1/auth/token/refresh/` | Issue new access token from refresh token | `refresh` | `AllowAny` (valid refresh token) | `200`, `400`, `401` |
| `POST` | `/api/v1/auth/logout/` | Revoke/blacklist refresh token | `refresh` | `IsAuthenticated` | `200`/`205`, `400`, `401` |
| `GET` | `/api/v1/auth/me/` | Retrieve authenticated admin profile | None | `IsAuthenticated` | `200`, `401` |

**Login Request / Response Example:**
```json
// Request
{ "username": "admin@campus.edu", "password": "••••••••" }

// Response (200 OK)
{
  "success": true,
  "data": {
    "access": "<jwt_access_token>",
    "refresh": "<jwt_refresh_token>",
    "user": { "id": 1, "username": "admin@campus.edu", "role": "admin" }
  }
}
```

---

## 3. Public Landing Summary (`NOT IMPLEMENTED`)

### `GET /api/v1/public/campus-summary/`
- **Purpose:** Non-PII aggregate summary for `CampusTourLanding` (`/`), replacing unauthenticated full-table fetches.
- **Tables:** `DEPARTMENT`, `student` (count only), `faculty` (count only), `COURSE`, `Attendance` (rate/trend only).
- **Auth / Permissions:** `AllowAny` (read-only; excludes `email`, `phone`, `dob`, `salary`, `fees`, `Result`).
- **Response (`200 OK`):**
  ```json
  {
    "success": true,
    "data": {
      "counts": { "students": 25, "programs": 7, "faculty": 12, "departments": 5, "attendance_rate": 64 },
      "departments": [{ "dept_id": 1, "dept_name": "Computer Science", "student_count": 5 }],
      "programs": [{ "course_id": 301, "course_Name": "BSc Computer", "COURSE_CODE": "BSC-CS", "INSTRUCTOR_NAME": "Dr. Ananya Rao" }],
      "attendance_trend": [{ "label": "Nov 1", "value": 80 }]
    }
  }
  ```

---

## 4. Dashboard, Reports, Search & Workspace (`NOT IMPLEMENTED`)

| Method | Endpoint | Purpose | Query Params / Request Body | Auth / Permissions | Status Codes |
|---|---|---|---|---|---|
| `GET` | `/api/v1/dashboard/summary/` | KPIs, dept enrollment, attendance breakdown/trend, recent 5 students, upcoming deadlines | `?trend_points=7&recent_limit=5&deadline_limit=4` | `IsAuthenticated`, `IsAdminUser` | `200`, `400`, `401`, `403` |
| `GET` | `/api/v1/reports/overview/` | Aggregated dept, fees, and attendance reports | `?dept_id=&date_from=&date_to=&format=json\|csv` | `IsAuthenticated`, `IsAdminUser` | `200`, `400`, `401`, `403` |
| `GET` | `/api/v1/search/` | Cross-module global search | `?q=<required>&module=&limit=10` | `IsAuthenticated`, `IsAdminUser` | `200`, `400`, `401`, `403` |
| `GET` | `/api/v1/workspace/backup/` | Export all 14 tables as JSON backup | None | `IsAuthenticated`, `IsAdminUser` | `200`, `401`, `403` |
| `POST` | `/api/v1/workspace/import/` | Atomic demo-to-backend seed import (FK tier order) | `{ "skip_existing": true, "collections": { ... } }` | `IsAuthenticated`, `IsAdminUser` | `200`/`201`, `400`, `401`, `403` |

---

## 5. Core 14 Resource Modules

> **Shared Policy:** All 14 modules require `IsAuthenticated` + `IsAdminUser` in DRF.
> - `GET` collection, `POST`, `PUT`, `DELETE` are **`EXISTING IN FRONTEND`** (currently under `/api/`, mapped here to `/api/v1/`).
> - `GET` item (`/{id}/`), `PATCH /{id}/`, `?search=`, `?ordering=`, `?page=`, `?page_size=`, module filter params, and relationship sub-resources are **`NOT IMPLEMENTED`**.

### 5.1 Departments — `/api/v1/departments/` (PK: `dept_id`, Table: `DEPARTMENT`)
- **Operations:** `GET /` (`EXISTING`), `GET /{dept_id}/` (`NOT IMPLEMENTED`), `POST /` (`EXISTING`), `PUT /{dept_id}/` (`EXISTING`), `PATCH /{dept_id}/` (`NOT IMPLEMENTED`), `DELETE /{dept_id}/` (`EXISTING`, `409` if referenced by `student`/`faculty`).
- **Sub-resources (`NOT IMPLEMENTED`):** `GET /api/v1/departments/{dept_id}/students/`, `GET /api/v1/departments/{dept_id}/faculty/`.
- **Query Params (`NOT IMPLEMENTED`):** `search` (`dept_name`, `hod_name`, `dept_id`), `ordering` (`dept_id`, `dept_name`, `budget`), `page`, `page_size`, `include_counts`.
- **Required Fields (`POST`):** `dept_id` (int ≥ 1), `dept_name` (str).
- **Optional Fields:** `total_students` (int ≥ 0), `total_faculty` (int ≥ 0), `feedback` (float ≥ 0), `budget` (decimal ≥ 0), `hod_name` (str).
- **Example `POST` Request:**
  ```json
  { "dept_id": 6, "dept_name": "Electronics", "total_students": 0, "total_faculty": 0, "budget": 500000, "hod_name": "Dr. Rao" }
  ```

### 5.2 Students — `/api/v1/students/` (PK: `student_id`, Table: `student`)
- **Operations:** `GET /` (`EXISTING`), `GET /{student_id}/` (`NOT IMPLEMENTED`), `POST /` (`EXISTING`), `PUT /{student_id}/` (`EXISTING`), `PATCH /{student_id}/` (`NOT IMPLEMENTED`), `DELETE /{student_id}/` (`EXISTING`, `409` if child rows exist).
- **Sub-resource (`NOT IMPLEMENTED`):** `GET /api/v1/students/{student_id}/academic-profile/` (aggregates `Hostel`, `enrollment`/`COURSE`, `Attendance`, `fees`, `Result`, `Library`).
- **Query Params (`NOT IMPLEMENTED`):** `dept_id` (int), `gender`, `search` (`student_id`, `name`, `email`, `phone`), `ordering` (`student_id`, `name`, `age`, `dob`), `page`, `page_size`.
- **Required Fields (`POST`):** `student_id` (int ≥ 1), `name` (str), `dept_id` (int FK → `DEPARTMENT`).
- **Optional Fields:** `email` (unique), `phone` (unique), `dob` (`YYYY-MM-DD`), `age` (int ≥ 18), `gender` (`other`|`male`|`female`).
- **Example `POST` Request / `201` Response:**
  ```json
  // Request
  { "student_id": 1026, "name": "Neha Patel", "email": "neha@campus.edu", "phone": "9876543299", "dob": "2005-05-12", "dept_id": 1, "age": 20, "gender": "female" }

  // Response (201 Created)
  { "success": true, "data": { "student_id": 1026, "name": "Neha Patel", "email": "neha@campus.edu", "phone": "9876543299", "dob": "2005-05-12", "dept_id": 1, "age": 20, "gender": "female" } }
  ```

### 5.3 Faculty — `/api/v1/faculty/` (PK: `faculty_id`, Table: `faculty`)
- **Operations:** `GET /` (`EXISTING`), `GET /{faculty_id}/` (`NOT IMPLEMENTED`), `POST /` (`EXISTING`), `PUT /{faculty_id}/` (`EXISTING`), `DELETE /{faculty_id}/` (`EXISTING`, `409` if referenced by `subjects`/`Assignment`).
- **Query Params (`NOT IMPLEMENTED`):** `dept_id`, `search`, `ordering`, `page`, `page_size`.
- **Required Fields (`POST`):** `faculty_id` (int ≥ 1), `dept_id` (int FK → `DEPARTMENT`), `faculty_name` (str).
- **Optional Fields:** `email` (unique), `phone`, `salary` (decimal ≥ 0), `joining_date` (`YYYY-MM-DD`).

### 5.4 Courses — `/api/v1/courses/` (PK: `course_id`, Table: `COURSE`)
- **Operations:** `GET /` (`EXISTING`), `GET /{course_id}/` (`NOT IMPLEMENTED`), `POST /` (`EXISTING`), `PUT /{course_id}/` (`EXISTING`), `DELETE /{course_id}/` (`EXISTING`, `409` if referenced by `subjects`/`enrollment`).
- **Query Params (`NOT IMPLEMENTED`):** `search`, `ordering`, `page`, `page_size`.
- **Required Fields (`POST`):** `course_id` (int ≥ 1), `course_Name` (str), `COURSE_CODE` (str, unique case-insensitive), `INSTRUCTOR_NAME` (str).
- **Optional Fields:** `FEES` (int > 0), `TOTAL_STUDENTS` (int ≥ 0).

### 5.5 Subjects — `/api/v1/subjects/` (PK: `subject_id`, Table: `subjects`)
- **Operations:** `GET /` (`EXISTING`), `GET /{subject_id}/` (`NOT IMPLEMENTED`), `POST /` (`EXISTING`), `PUT /{subject_id}/` (`EXISTING`), `PATCH /{subject_id}/` (`NOT IMPLEMENTED`), `DELETE /{subject_id}/` (`EXISTING`, `409` if referenced).
- **Query Params (`NOT IMPLEMENTED`):** `student_id`, `faculty_id`, `course_id`, `semester`, `search`, `ordering`, `page`, `page_size`.
- **Required Fields (`POST`):** `subject_id` (int ≥ 1), `student_name`, `student_id` (FK), `faculty_id` (FK), `course_id` (FK).
- **Optional Fields:** `subject_name` (unique), `faculty_name`, `marks` (number ≥ 0), `semester` (int ≥ 0), `lec_time` (int > 0).

### 5.6 Classrooms — `/api/v1/classrooms/` (PK: `CLASS_ID`, Table: `CLASSROOM`)
- **Operations:** `GET /` (`EXISTING`), `GET /{CLASS_ID}/` (`NOT IMPLEMENTED`), `POST /` (`EXISTING`), `PUT /{CLASS_ID}/` (`EXISTING`), `DELETE /{CLASS_ID}/` (`EXISTING`).
- **Query Params (`NOT IMPLEMENTED`):** `student_id`, `BUILDING_NAME`, `FLOOR_NUMBER`, `search`, `ordering`, `page`, `page_size`.
- **Required Fields (`POST`):** `CLASS_ID` (int ≥ 1), `student_id` (FK), `CLASS_NAME`, `BUILDING_NAME`, `COURSE_NAME`.
- **Optional Fields:** `ROOM_NUMBER` (int ≥ 0, unique), `CAPACITY` (int > 0), `FLOOR_NUMBER` (int ≥ 0).

### 5.7 Enrollments — `/api/v1/enrollments/` (PK: `enrollment_id`, Table: `enrollment`)
- **Operations:** `GET /` (`EXISTING`), `GET /{enrollment_id}/` (`NOT IMPLEMENTED`), `POST /` (`EXISTING`), `PUT /{enrollment_id}/` (`EXISTING`), `PATCH /{enrollment_id}/` (`NOT IMPLEMENTED`), `DELETE /{enrollment_id}/` (`EXISTING`).
- **Query Params (`NOT IMPLEMENTED`):** `student_id`, `course_id`, `semester`, `fees_paid`, `search`, `ordering`, `page`, `page_size`.
- **Required Fields (`POST`):** `enrollment_id` (int ≥ 1), `student_name`, `course_id` (FK), `student_id` (FK).
- **Optional Fields:** `applying_date`, `semester`, `fees_paid` (`No`|`Yes` or bool).
- **Constraint:** `UNIQUE(student_id, course_id)` (`409 Conflict`).

### 5.8 Fees — `/api/v1/fees/` (PK: `fees_id`, Table: `fees`)
- **Operations:** `GET /` (`EXISTING`), `GET /{fees_id}/` (`NOT IMPLEMENTED`), `POST /` (`EXISTING`), `PUT /{fees_id}/` (`EXISTING`), `PATCH /{fees_id}/` (`NOT IMPLEMENTED`), `DELETE /{fees_id}/` (`EXISTING`).
- **Query Params (`NOT IMPLEMENTED`):** `student_id`, `fees_paid`, `payment_method`, `date_from`, `date_to`, `search`, `ordering`, `page`, `page_size`.
- **Required Fields (`POST`):** `fees_id` (int ≥ 1), `student_name`, `payment_method` (`upi`|`debit card`|`cash`|`net banking`).
- **Optional Fields:** `student_id` (nullable FK), `amount` (number ≥ 0), `fees_paid` (`No`|`Yes` or bool), `course_name`, `payment_date`.

### 5.9 Examinations — `/api/v1/examinations/` (PK: `exam_id`, Table: `Examination`)
- **Operations:** `GET /` (`EXISTING`), `GET /{exam_id}/` (`NOT IMPLEMENTED`), `POST /` (`EXISTING`), `PUT /{exam_id}/` (`EXISTING`), `PATCH /{exam_id}/` (`NOT IMPLEMENTED`), `DELETE /{exam_id}/` (`EXISTING`, `409` if referenced by `Result`).
- **Sub-resource (`NOT IMPLEMENTED`):** `GET /api/v1/examinations/{exam_id}/results/`.
- **Query Params (`NOT IMPLEMENTED`):** `student_id`, `subject_id`, `exam_type`, `upcoming`, `date_from`, `date_to`, `search`, `ordering`, `page`, `page_size`.
- **Required Fields (`POST`):** `exam_id` (int ≥ 1), `student_id` (FK), `exam_name`, `subject_id` (FK), `total_marks` (int > 0), `passing_marks` (int ≥ 0, `<= total_marks`).
- **Optional Fields:** `exam_date`, `exam_type`.

### 5.10 Results — `/api/v1/results/` (PK: `result_id`, Table: `Result`)
- **Operations:** `GET /` (`EXISTING`), `GET /{result_id}/` (`NOT IMPLEMENTED`), `POST /` (`EXISTING`), `PUT /{result_id}/` (`EXISTING`), `PATCH /{result_id}/` (`NOT IMPLEMENTED`), `DELETE /{result_id}/` (`EXISTING`).
- **Query Params (`NOT IMPLEMENTED`):** `student_id`, `exam_id`, `Semester`, `Grade`, `search`, `ordering`, `page`, `page_size`.
- **Required Fields (`POST`):** `result_id` (int ≥ 1), `student_id` (FK), `exam_id` (FK), `student_Fname`, `student_Lname`, `Subject_name`.
- **Optional Fields:** `Student_department`, `Semester`, `marks_obtained` (decimal ≥ 0, `<= max_marks`), `max_marks` (int ≥ 0), `Grade`.

### 5.11 Library — `/api/v1/library/` (PK: `issue_id`, Table: `Library`)
- **Operations:** `GET /` (`EXISTING`), `GET /{issue_id}/` (`NOT IMPLEMENTED`), `POST /` (`EXISTING`), `PUT /{issue_id}/` (`EXISTING`), `PATCH /{issue_id}/` (`NOT IMPLEMENTED`), `DELETE /{issue_id}/` (`EXISTING`).
- **Query Params (`NOT IMPLEMENTED`):** `student_id`, `return_status`, `overdue`, `search`, `ordering`, `page`, `page_size`.
- **Required Fields (`POST`):** `issue_id` (int ≥ 1), `student_id` (FK), `book_title`, `issue_date`, `due_date` (`>= issue_date`).
- **Optional Fields:** `isbn`, `return_status`, `fine`.

### 5.12 Attendance — `/api/v1/attendance/` (PK: `attendance_id`, Table: `Attendance`)
- **Operations:** `GET /` (`EXISTING`), `GET /{attendance_id}/` (`NOT IMPLEMENTED`), `POST /` (`EXISTING`), `PUT /{attendance_id}/` (`EXISTING`), `PATCH /{attendance_id}/` (`NOT IMPLEMENTED`), `DELETE /{attendance_id}/` (`EXISTING`).
- **Query Params (`NOT IMPLEMENTED`):** `student_id`, `subject_id`, `status` (`Present|Absent|Late`), `date_from`, `date_to`, `search`, `ordering`, `page`, `page_size`.
- **Required Fields (`POST`):** `attendance_id` (int ≥ 1), `student_id` (FK), `subject_id` (FK), `attendance_date`.
- **Optional Fields:** `status` (`Present|Absent|Late`, default `'Present'`), `total_lectures` (int ≥ 0), `remarks`.

### 5.13 Assignments — `/api/v1/assignments/` (PK: `assignment_id`, Table: `Assignment`)
- **Operations:** `GET /` (`EXISTING`), `GET /{assignment_id}/` (`NOT IMPLEMENTED`), `POST /` (`EXISTING`), `PUT /{assignment_id}/` (`EXISTING`), `PATCH /{assignment_id}/` (`NOT IMPLEMENTED`), `DELETE /{assignment_id}/` (`EXISTING`).
- **Query Params (`NOT IMPLEMENTED`):** `subject_id`, `faculty_id`, `status` (`Pending|Submitted|Reviewed`), `upcoming`, `search`, `ordering`, `page`, `page_size`.
- **Required Fields (`POST`):** `assignment_id` (int ≥ 1), `subject_id` (FK), `faculty_id` (FK), `assignment_name`, `assigned_date`.
- **Optional Fields:** `description`, `submission_date` (`>= assigned_date`), `total_marks` (decimal > 0), `status` (`Pending|Submitted|Reviewed`, default `'Pending'`).

### 5.14 Hostels — `/api/v1/hostels/` (PK: `hostel_id`, Table: `Hostel`)
- **Operations:** `GET /` (`EXISTING`), `GET /{hostel_id}/` (`NOT IMPLEMENTED`), `POST /` (`EXISTING`), `PUT /{hostel_id}/` (`EXISTING`), `PATCH /{hostel_id}/` (`NOT IMPLEMENTED`), `DELETE /{hostel_id}/` (`EXISTING`).
- **Query Params (`NOT IMPLEMENTED`):** `student_id`, `room_type` (`Single|Double|Triple`), `hostel_status` (`Active|Inactive`), `search`, `ordering`, `page`, `page_size`.
- **Required Fields (`POST`):** `hostel_id` (int ≥ 1), `student_id` (`UNIQUE` FK → `student`, `1:1`), `hostel_name`, `room_number` (int ≥ 0), `joining_date`.
- **Optional Fields:** `room_type` (`Single|Double|Triple`, default `'Single'`), `monthly_fees` (decimal > 0), `hostel_status` (`Active|Inactive`, default `'Active'`).
