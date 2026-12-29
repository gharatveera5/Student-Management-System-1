# API Schema Mapping

> **Source of Truth:** `_source/database/schema.sql` (`SMS` database, 14 tables), cross-referenced against `src/App.jsx`, `src/api/endpoints.js`, and `backend/server.js`.  
> **Global SQL Notes:** No table defines `AUTO_INCREMENT` (all PKs are bare `INT PRIMARY KEY`) and no `FOREIGN KEY` declares `ON DELETE` / `ON UPDATE` clauses.

---

## 1. Table Dependency Order

- **Tier 0 (Root):** `DEPARTMENT`, `COURSE`
- **Tier 1:** `student` (`DEPARTMENT`), `faculty` (`DEPARTMENT`)
- **Tier 2:** `subjects` (`student`, `faculty`, `COURSE`), `enrollment` (`student`, `COURSE`), `CLASSROOM`, `fees`, `Library`, `Hostel` (`student`)
- **Tier 3:** `Examination` (`student`, `subjects`), `Attendance` (`student`, `subjects`), `Assignment` (`subjects`, `faculty`)
- **Tier 4 (Leaf):** `Result` (`student`, `Examination`)

---

## 2. Table-by-Table Mapping (`_source/database/schema.sql`)

### 2.1 `DEPARTMENT`
- **Frontend Usage:** `/departments` (`ModulePage`), `CampusTourLanding` (`#academics`), `Dashboard` (`analytics-panel`, `recent-panel`), `/students` (`departmentFilter`).
- **API Endpoints:** `/api/v1/departments/` (`GET`/`POST`/`PUT`/`DELETE` existing; `GET /{id}/`, `PATCH`, `/students/`, `/faculty/` `NOT IMPLEMENTED`).
- **Relationships:** `1:N` parent to `student` and `faculty`.
- **Columns:**
  - `dept_id` (`INT`, PK, NOT NULL)
  - `student_name` (`VARCHAR(50)`, NULL) *(unused in frontend & seed)*
  - `dept_name` (`VARCHAR(100)`, NOT NULL)
  - `total_students` (`INT`, NULL, `CHECK >= 0`)
  - `total_faculty` (`INT`, NULL)
  - `feedback` (`FLOAT`, NULL)
  - `budget` (`DECIMAL(10,2)`, NULL)
  - `hod_name` (`VARCHAR(50)`, NULL, free-text)

### 2.2 `student`
- **Frontend Usage:** `/students` (`ModulePage`), `/dashboard` (`Dashboard`), `CampusTourLanding`.
- **API Endpoints:** `/api/v1/students/` (`GET`/`POST`/`PUT`/`DELETE` existing; `GET /{id}/`, `PATCH`, `/academic-profile/` `NOT IMPLEMENTED`).
- **Relationships:** `N:1` → `DEPARTMENT`; `1:1` ↔ `Hostel`; `1:N` → `subjects`, `CLASSROOM`, `enrollment`, `fees`, `Examination`, `Result`, `Library`, `Attendance`; `M:N` ↔ `COURSE` via `enrollment`.
- **Columns:**
  - `student_id` (`INT`, PK, NOT NULL)
  - `name` (`VARCHAR(50)`, NOT NULL)
  - `email` (`VARCHAR(100)`, NULL, `UNIQUE`)
  - `phone` (`BIGINT`, NULL, `UNIQUE`)
  - `dob` (`DATE`, NULL)
  - `dept_id` (`INT`, NOT NULL, FK → `DEPARTMENT.dept_id`)
  - `age` (`INT`, NULL, `CHECK >= 18`)
  - `gender` (`VARCHAR(10)`, NULL, default `'other'`)

### 2.3 `faculty`
- **Frontend Usage:** `/faculty` (`ModulePage`), `Dashboard` (count KPI), `CampusTourLanding` (count KPI).
- **API Endpoints:** `/api/v1/faculty/` (`GET`/`POST`/`PUT`/`DELETE` existing; `GET /{id}/` `NOT IMPLEMENTED`).
- **Relationships:** `N:1` → `DEPARTMENT`; `1:N` → `subjects`, `Assignment`.
- **Columns:**
  - `faculty_id` (`INT`, PK, NOT NULL)
  - `dept_id` (`INT`, NOT NULL, FK → `DEPARTMENT.dept_id`)
  - `faculty_name` (`VARCHAR(50)`, NOT NULL)
  - `email` (`VARCHAR(100)`, NULL, `UNIQUE`)
  - `phone` (`BIGINT`, NULL)
  - `salary` (`DECIMAL(10,2)`, NULL)
  - `joining_date` (`DATE`, NULL)

### 2.4 `COURSE`
- **Frontend Usage:** `/courses` (`ModulePage`), `Dashboard` (count KPI), `CampusTourLanding` (`#academics`, KPI).
- **API Endpoints:** `/api/v1/courses/` (`GET`/`POST`/`PUT`/`DELETE` existing; `GET /{id}/` `NOT IMPLEMENTED`).
- **Relationships:** `1:N` → `subjects`, `enrollment`; `M:N` ↔ `student` via `enrollment`.
- **Columns:**
  - `course_id` (`INT`, PK, NOT NULL)
  - `course_Name` (`VARCHAR(10)`, NOT NULL)
  - `COURSE_CODE` (`VARCHAR(20)`, NOT NULL, `UNIQUE`)
  - `FEES` (`INT`, NULL, `CHECK > 0`)
  - `INSTRUCTOR_NAME` (`VARCHAR(50)`, NOT NULL, free-text)
  - `TOTAL_STUDENTS` (`INT`, NULL, default `0`)

### 2.5 `subjects`
- **Frontend Usage:** `/subjects` (`ModulePage`).
- **API Endpoints:** `/api/v1/subjects/` (`GET`/`POST`/`PUT`/`DELETE` existing; `GET /{id}/`, `PATCH` `NOT IMPLEMENTED`).
- **Relationships:** `N:1` → `student`, `faculty`, `COURSE`; `1:N` → `Examination`, `Attendance`, `Assignment`.
- **Columns:**
  - `subject_id` (`INT`, PK, NOT NULL)
  - `subject_name` (`VARCHAR(50)`, NULL, `UNIQUE`)
  - `student_name` (`VARCHAR(50)`, NOT NULL)
  - `faculty_name` (`VARCHAR(50)`, NULL)
  - `marks` (`DECIMAL(5,2)`, NULL)
  - `semester` (`INT`, NULL)
  - `student_id` (`INT`, NOT NULL, FK → `student.student_id`)
  - `lec_time` (`INT`, NULL, default `1`, `CHECK > 0`)
  - `faculty_id` (`INT`, NOT NULL, FK → `faculty.faculty_id`)
  - `course_id` (`INT`, NOT NULL, FK → `COURSE.course_id`)

### 2.6 `CLASSROOM`
- **Frontend Usage:** `/classrooms` (`ModulePage`).
- **API Endpoints:** `/api/v1/classrooms/` (`GET`/`POST`/`PUT`/`DELETE` existing; `GET /{id}/` `NOT IMPLEMENTED`).
- **Relationships:** `N:1` → `student`.
- **Columns:**
  - `CLASS_ID` (`INT`, PK, NOT NULL)
  - `student_id` (`INT`, NOT NULL, FK → `student.student_id`)
  - `CLASS_NAME` (`VARCHAR(20)`, NOT NULL)
  - `ROOM_NUMBER` (`INT`, NULL, `UNIQUE`)
  - `BUILDING_NAME` (`VARCHAR(50)`, NOT NULL)
  - `CAPACITY` (`INT`, NULL, `CHECK > 0`)
  - `FLOOR_NUMBER` (`INT`, NULL, `CHECK >= 0`)
  - `COURSE_NAME` (`VARCHAR(50)`, NOT NULL, free-text)

### 2.7 `enrollment`
- **Frontend Usage:** `/enrollments` (`ModulePage`).
- **API Endpoints:** `/api/v1/enrollments/` (`GET`/`POST`/`PUT`/`DELETE` existing; `GET /{id}/`, `PATCH` `NOT IMPLEMENTED`).
- **Relationships:** `M:N` junction between `student` and `COURSE` (`UNIQUE(student_id, course_id)`).
- **Columns:**
  - `enrollment_id` (`INT`, PK, NOT NULL)
  - `student_name` (`VARCHAR(20)`, NOT NULL)
  - `applying_date` (`DATE`, NULL)
  - `course_id` (`INT`, NOT NULL, FK → `COURSE.course_id`)
  - `semester` (`INT`, NULL)
  - `student_id` (`INT`, NOT NULL, FK → `student.student_id`)
  - `fees_paid` (`BOOL`, NULL)

### 2.8 `fees`
- **Frontend Usage:** `/fees` (`ModulePage`).
- **API Endpoints:** `/api/v1/fees/` (`GET`/`POST`/`PUT`/`DELETE` existing; `GET /{id}/`, `PATCH` `NOT IMPLEMENTED`).
- **Relationships:** Optional `N:1` → `student` (`student_id` nullable).
- **Columns:**
  - `fees_id` (`INT`, PK, NOT NULL)
  - `student_name` (`VARCHAR(20)`, NOT NULL)
  - `student_id` (`INT`, NULL, FK → `student.student_id`)
  - `amount` (`INT`, NULL, default `101010`)
  - `fees_paid` (`BOOL`, NULL)
  - `course_name` (`VARCHAR(20)`, NULL, free-text)
  - `payment_date` (`DATE`, NULL)
  - `payment_method` (`VARCHAR(20)`, NOT NULL, `CHECK IN ('upi','debit card','cash','net banking')`)

### 2.9 `Examination`
- **Frontend Usage:** `/examinations` (`ModulePage`), `Dashboard` (`calendar-panel`).
- **API Endpoints:** `/api/v1/examinations/` (`GET`/`POST`/`PUT`/`DELETE` existing; `GET /{id}/`, `PATCH`, `/results/` `NOT IMPLEMENTED`).
- **Relationships:** `N:1` → `student`, `subjects`; `1:N` → `Result`.
- **Columns:**
  - `exam_id` (`INT`, PK, NOT NULL)
  - `student_id` (`INT`, NOT NULL, FK → `student.student_id`)
  - `exam_name` (`VARCHAR(100)`, NOT NULL)
  - `subject_id` (`INT`, NOT NULL, FK → `subjects.subject_id`)
  - `exam_date` (`DATE`, NULL)
  - `total_marks` (`INT`, NOT NULL)
  - `passing_marks` (`INT`, NOT NULL)
  - `exam_type` (`VARCHAR(50)`, NULL)

### 2.10 `Result`
- **Frontend Usage:** `/results` (`ModulePage`).
- **API Endpoints:** `/api/v1/results/` (`GET`/`POST`/`PUT`/`DELETE` existing; `GET /{id}/`, `PATCH` `NOT IMPLEMENTED`).
- **Relationships:** `N:1` → `student`, `Examination`.
- **Columns:**
  - `result_id` (`INT`, PK, NOT NULL)
  - `student_id` (`INT`, NOT NULL, FK → `student.student_id`)
  - `exam_id` (`INT`, NOT NULL, FK → `Examination.exam_id`)
  - `student_Fname` (`VARCHAR(200)`, NOT NULL)
  - `student_Lname` (`VARCHAR(200)`, NOT NULL)
  - `Student_department` (`VARCHAR(200)`, NULL, free-text)
  - `Semester` (`VARCHAR(200)`, NULL)
  - `Subject_name` (`VARCHAR(200)`, NOT NULL, free-text)
  - `marks_obtained` (`DECIMAL`, NULL) *(no precision/scale)*
  - `max_marks` (`INT`, NULL)
  - `Grade` (`VARCHAR(200)`, NULL)

### 2.11 `Library`
- **Frontend Usage:** `/library` (`ModulePage`).
- **API Endpoints:** `/api/v1/library/` (`GET`/`POST`/`PUT`/`DELETE` existing; `GET /{id}/`, `PATCH` `NOT IMPLEMENTED`).
- **Relationships:** `N:1` → `student`.
- **Columns:**
  - `issue_id` (`INT`, PK, NOT NULL)
  - `student_id` (`INT`, NOT NULL, FK → `student.student_id`)
  - `book_title` (`VARCHAR(150)`, NOT NULL)
  - `isbn` (`VARCHAR(200)`, NULL)
  - `issue_date` (`DATE`, NOT NULL)
  - `due_date` (`DATE`, NOT NULL)
  - `return_status` (`VARCHAR(200)`, NULL)
  - `fine` (`VARCHAR(200)`, NULL)

### 2.12 `Attendance`
- **Frontend Usage:** `/attendance` (`ModulePage`), `Dashboard` (`attendance-panel` + `SimpleGraph`), `CampusTourLanding`.
- **API Endpoints:** `/api/v1/attendance/` (`GET`/`POST`/`PUT`/`DELETE` existing; `GET /{id}/`, `PATCH` `NOT IMPLEMENTED`).
- **Relationships:** `N:1` → `student`, `subjects`.
- **Columns:**
  - `attendance_id` (`INT`, PK, NOT NULL)
  - `student_id` (`INT`, NOT NULL, FK → `student.student_id`)
  - `subject_id` (`INT`, NOT NULL, FK → `subjects.subject_id`)
  - `attendance_date` (`DATE`, NOT NULL)
  - `status` (`VARCHAR(20)`, NULL, default `'Present'`)
  - `total_lectures` (`INT`, NULL, `CHECK >= 0`)
  - `remarks` (`VARCHAR(100)`, NULL)

### 2.13 `Assignment`
- **Frontend Usage:** `/assignments` (`ModulePage`), `Dashboard` (`calendar-panel`).
- **API Endpoints:** `/api/v1/assignments/` (`GET`/`POST`/`PUT`/`DELETE` existing; `GET /{id}/`, `PATCH` `NOT IMPLEMENTED`).
- **Relationships:** `N:1` → `subjects`, `faculty`.
- **Columns:**
  - `assignment_id` (`INT`, PK, NOT NULL)
  - `subject_id` (`INT`, NOT NULL, FK → `subjects.subject_id`)
  - `faculty_id` (`INT`, NOT NULL, FK → `faculty.faculty_id`)
  - `assignment_name` (`VARCHAR(100)`, NOT NULL)
  - `description` (`TEXT`, NULL)
  - `assigned_date` (`DATE`, NOT NULL)
  - `submission_date` (`DATE`, NULL)
  - `total_marks` (`DECIMAL(5,2)`, NULL, `CHECK > 0`)
  - `status` (`VARCHAR(20)`, NULL, default `'Pending'`)

### 2.14 `Hostel`
- **Frontend Usage:** `/hostels` (`ModulePage`).
- **API Endpoints:** `/api/v1/hostels/` (`GET`/`POST`/`PUT`/`DELETE` existing; `GET /{id}/`, `PATCH` `NOT IMPLEMENTED`).
- **Relationships:** `1:1` ↔ `student` (`UNIQUE(student_id)`).
- **Columns:**
  - `hostel_id` (`INT`, PK, NOT NULL)
  - `student_id` (`INT`, NOT NULL, `UNIQUE`, FK → `student.student_id`)
  - `hostel_name` (`VARCHAR(100)`, NOT NULL)
  - `room_number` (`INT`, NOT NULL)
  - `room_type` (`VARCHAR(30)`, NULL, default `'Single'`)
  - `monthly_fees` (`DECIMAL(10,2)`, NULL, `CHECK > 0`)
  - `joining_date` (`DATE`, NOT NULL)
  - `hostel_status` (`VARCHAR(20)`, NULL, default `'Active'`)

---

## 3. Auxiliary Local SQLite Demo Tables (`backend/server.js`)

Not part of `_source/database/schema.sql` and **must not** be exposed via public APIs:
- `demo_records`: `module` (`TEXT NOT NULL`), `record_id` (`TEXT NOT NULL`), `payload` (`TEXT NOT NULL`), `created_at`, `updated_at` (`PRIMARY KEY (module, record_id)`).
- `demo_meta`: `key` (`TEXT PRIMARY KEY`), `value` (`TEXT NOT NULL`).
