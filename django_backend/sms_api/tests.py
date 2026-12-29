from django.contrib.auth import get_user_model
from django.db import connection
from django.test import TransactionTestCase
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import AccessToken

from .models import (
    Assignment,
    Attendance,
    Classroom,
    Course,
    Department,
    Enrollment,
    Examination,
    Faculty,
    Fees,
    Hostel,
    Library,
    Result,
    Student,
    Subject,
)

User = get_user_model()

SMS_MODELS = [
    Department,
    Student,
    Faculty,
    Course,
    Subject,
    Classroom,
    Enrollment,
    Fees,
    Examination,
    Result,
    Library,
    Attendance,
    Assignment,
    Hostel,
]


class SmsApiModuleTests(TransactionTestCase):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        # Create unmanaged tables only inside the temporary test database.
        existing = set(connection.introspection.table_names())
        with connection.schema_editor(atomic=False) as editor:
            for model in SMS_MODELS:
                if model._meta.db_table not in existing:
                    editor.create_model(model)

    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(username='sms_admin', email='admin@campus.edu', is_staff=True)
        self.student_user = User.objects.create_user(username='sms_user', email='user@campus.edu', is_staff=False)
        self.admin_token = str(AccessToken.for_user(self.admin))
        self.user_token = str(AccessToken.for_user(self.student_user))

    def _auth_admin(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.admin_token}')

    def test_unauthenticated_and_non_admin_are_blocked(self):
        for path in ('/api/v1/departments', '/api/v1/students', '/api/v1/fees', '/api/v1/results'):
            res_anon = self.client.get(path)
            self.assertEqual(res_anon.status_code, 401, path)

            self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.user_token}')
            res_user = self.client.get(path)
            self.assertEqual(res_user.status_code, 403, path)
            self.client.credentials()

    def test_all_14_modules_full_crud_flow(self):
        self._auth_admin()

        # 1. Department
        res = self.client.post('/api/v1/departments', {'dept_id': 1, 'dept_name': 'Computer Science', 'budget': '500000.00'}, format='json')
        self.assertEqual(res.status_code, 201, res.data)
        self.assertEqual(self.client.get('/api/v1/departments').status_code, 200)
        self.assertEqual(self.client.get('/api/v1/departments/1').status_code, 200)
        self.assertEqual(self.client.patch('/api/v1/departments/1', {'dept_name': 'CS Dept'}, format='json').status_code, 200)

        # 2. Student
        res = self.client.post('/api/v1/students', {'student_id': 1001, 'name': 'Aarav', 'email': 'aarav@campus.edu', 'dept_id': 1, 'age': 20}, format='json')
        self.assertEqual(res.status_code, 201, res.data)
        self.assertEqual(self.client.get('/api/v1/students?dept_id=1').status_code, 200)

        # 3. Faculty
        res = self.client.post('/api/v1/faculty', {'faculty_id': 201, 'dept_id': 1, 'faculty_name': 'Dr. Rao', 'email': 'rao@campus.edu'}, format='json')
        self.assertEqual(res.status_code, 201, res.data)

        # 4. Course
        res = self.client.post('/api/v1/courses', {'course_id': 301, 'course_Name': 'BSc CS', 'COURSE_CODE': 'BSC-CS', 'FEES': 50000, 'INSTRUCTOR_NAME': 'Dr. Rao'}, format='json')
        self.assertEqual(res.status_code, 201, res.data)

        # 5. Subject
        res = self.client.post('/api/v1/subjects', {'subject_id': 401, 'subject_name': 'DBMS', 'student_name': 'Aarav', 'student_id': 1001, 'faculty_id': 201, 'course_id': 301, 'lec_time': 2}, format='json')
        self.assertEqual(res.status_code, 201, res.data)

        # 6. Classroom
        res = self.client.post('/api/v1/classrooms', {'CLASS_ID': 501, 'student_id': 1001, 'CLASS_NAME': 'Room A', 'ROOM_NUMBER': 101, 'BUILDING_NAME': 'Main', 'CAPACITY': 40, 'FLOOR_NUMBER': 1, 'COURSE_NAME': 'BSc CS'}, format='json')
        self.assertEqual(res.status_code, 201, res.data)

        # 7. Enrollment (accepts 'Yes' string -> bool)
        res = self.client.post('/api/v1/enrollments', {'enrollment_id': 601, 'student_name': 'Aarav', 'course_id': 301, 'student_id': 1001, 'fees_paid': 'Yes'}, format='json')
        self.assertEqual(res.status_code, 201, res.data)
        self.assertTrue(res.data['data']['fees_paid'])

        # 8. Fees
        res = self.client.post('/api/v1/fees', {'fees_id': 701, 'student_name': 'Aarav', 'student_id': 1001, 'amount': 50000, 'fees_paid': 'No', 'payment_method': 'upi'}, format='json')
        self.assertEqual(res.status_code, 201, res.data)
        self.assertFalse(res.data['data']['fees_paid'])

        # 9. Examination
        res = self.client.post('/api/v1/examinations', {'exam_id': 801, 'student_id': 1001, 'exam_name': 'Midterm', 'subject_id': 401, 'total_marks': 100, 'passing_marks': 40}, format='json')
        self.assertEqual(res.status_code, 201, res.data)

        # 10. Result
        res = self.client.post('/api/v1/results', {'result_id': 901, 'student_id': 1001, 'exam_id': 801, 'student_Fname': 'Aarav', 'student_Lname': 'Sharma', 'Subject_name': 'DBMS', 'marks_obtained': '88', 'max_marks': 100, 'Grade': 'A'}, format='json')
        self.assertEqual(res.status_code, 201, res.data)

        # 11. Library
        res = self.client.post('/api/v1/library', {'issue_id': 1101, 'student_id': 1001, 'book_title': 'Database Systems', 'issue_date': '2026-12-01', 'due_date': '2026-12-15'}, format='json')
        self.assertEqual(res.status_code, 201, res.data)

        # 12. Attendance
        res = self.client.post('/api/v1/attendance', {'attendance_id': 1201, 'student_id': 1001, 'subject_id': 401, 'attendance_date': '2026-12-01', 'status': 'Present'}, format='json')
        self.assertEqual(res.status_code, 201, res.data)

        # 13. Assignment
        res = self.client.post('/api/v1/assignments', {'assignment_id': 1301, 'subject_id': 401, 'faculty_id': 201, 'assignment_name': 'ER Diagram', 'assigned_date': '2026-12-01', 'submission_date': '2026-12-10', 'total_marks': '20.00'}, format='json')
        self.assertEqual(res.status_code, 201, res.data)

        # 14. Hostel
        res = self.client.post('/api/v1/hostels', {'hostel_id': 1401, 'student_id': 1001, 'hostel_name': 'North Block', 'room_number': 12, 'joining_date': '2026-08-01', 'monthly_fees': '6000.00'}, format='json')
        self.assertEqual(res.status_code, 201, res.data)

        # Verify DELETE works in leaf-to-root order
        for url in (
            '/api/v1/hostels/1401',
            '/api/v1/assignments/1301',
            '/api/v1/attendance/1201',
            '/api/v1/library/1101',
            '/api/v1/results/901',
            '/api/v1/examinations/801',
            '/api/v1/fees/701',
            '/api/v1/enrollments/601',
            '/api/v1/classrooms/501',
            '/api/v1/subjects/401',
            '/api/v1/courses/301',
            '/api/v1/faculty/201',
            '/api/v1/students/1001',
            '/api/v1/departments/1',
        ):
            self.assertEqual(self.client.delete(url).status_code, 200, url)

    def test_validation_rejects_invalid_records(self):
        self._auth_admin()
        self.client.post('/api/v1/departments', {'dept_id': 1, 'dept_name': 'CS'}, format='json')

        # Age < 18 rejected
        res = self.client.post('/api/v1/students', {'student_id': 1, 'name': 'Young', 'dept_id': 1, 'age': 16}, format='json')
        self.assertEqual(res.status_code, 400)

        # Passing marks > total marks rejected
        self.client.post('/api/v1/students', {'student_id': 2, 'name': 'A', 'dept_id': 1, 'age': 20}, format='json')
        self.client.post('/api/v1/faculty', {'faculty_id': 2, 'dept_id': 1, 'faculty_name': 'F'}, format='json')
        self.client.post('/api/v1/courses', {'course_id': 2, 'course_Name': 'CS', 'COURSE_CODE': 'C1', 'INSTRUCTOR_NAME': 'F'}, format='json')
        self.client.post('/api/v1/subjects', {'subject_id': 2, 'student_name': 'A', 'student_id': 2, 'faculty_id': 2, 'course_id': 2}, format='json')
        res = self.client.post('/api/v1/examinations', {'exam_id': 2, 'student_id': 2, 'exam_name': 'E', 'subject_id': 2, 'total_marks': 50, 'passing_marks': 60}, format='json')
        self.assertEqual(res.status_code, 400)

        # Due date before issue date rejected
        res = self.client.post('/api/v1/library', {'issue_id': 2, 'student_id': 2, 'book_title': 'B', 'issue_date': '2026-12-10', 'due_date': '2026-12-01'}, format='json')
        self.assertEqual(res.status_code, 400)
