# SMS Demo API Endpoint Contract

The included Express API implements these routes for the SQLite demo store. Start it with `npm run server` or start both frontend and API with `npm run dev:all`.

Base URL: `VITE_API_BASE_URL` (default: `http://localhost:5000/api`)

Collection `GET` responses must be a JSON array or an object with a `records` or `items` array. Mutations use JSON `POST` to the collection, `PUT` to the item, and `DELETE` to the item. Standard `{ "success": true, "data": ... }` response wrappers are supported. For cross-origin deployments, configure the backend to allow requests from the frontend origin.

| Collection | Collection endpoint | Item endpoint | Supported operations |
|---|---|---|---|
| DEPARTMENT | `/departments` | `/departments/:dept_id` | GET, POST, PUT, DELETE |
| student | `/students` | `/students/:student_id` | GET, POST, PUT, DELETE |
| faculty | `/faculty` | `/faculty/:faculty_id` | GET, POST, PUT, DELETE |
| COURSE | `/courses` | `/courses/:course_id` | GET, POST, PUT, DELETE |
| subjects | `/subjects` | `/subjects/:subject_id` | GET, POST, PUT, DELETE |
| CLASSROOM | `/classrooms` | `/classrooms/:class_id` | GET, POST, PUT, DELETE |
| enrollment | `/enrollments` | `/enrollments/:enrollment_id` | GET, POST, PUT, DELETE |
| fees | `/fees` | `/fees/:fees_id` | GET, POST, PUT, DELETE |
| Examination | `/examinations` | `/examinations/:exam_id` | GET, POST, PUT, DELETE |
| Result | `/results` | `/results/:result_id` | GET, POST, PUT, DELETE |
| Library | `/library` | `/library/:issue_id` | GET, POST, PUT, DELETE |
| Attendance | `/attendance` | `/attendance/:attendance_id` | GET, POST, PUT, DELETE |
| Assignment | `/assignments` | `/assignments/:assignment_id` | GET, POST, PUT, DELETE |
| Hostel | `/hostels` | `/hostels/:hostel_id` | GET, POST, PUT, DELETE |

## Health check

`GET /api/health` returns `{ "success": true, "data": { "status": "ok", "database": "sqlite" } }`.

## Create request example

`POST /api/students`

```json
{
  "student_id": 1004,
  "name": "Sample Student",
  "email": "sample@campus.edu",
  "phone": "9876543213",
  "dob": "2005-03-15",
  "dept_id": 1,
  "age": 21,
  "gender": "Other"
}
```

## Standard response shape

```json
{
  "success": true,
  "message": "Student created successfully",
  "data": {
    "student_id": 1004,
    "name": "Sample Student"
  }
}
```

## Frontend field mapping

The form fields in `src/App.jsx` are based on the supplied SQL column names. Foreign-key fields accept IDs as text/number inputs. Mock records are isolated in `src/data/seedData.js`; the API paths are centralized in `src/api/endpoints.js`.
