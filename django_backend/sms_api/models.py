from django.db import models


class Department(models.Model):
    dept_id = models.IntegerField(primary_key=True, db_column='dept_id')
    student_name = models.CharField(max_length=50, null=True, blank=True, db_column='student_name')
    dept_name = models.CharField(max_length=100, db_column='dept_name')
    total_students = models.IntegerField(null=True, blank=True, db_column='total_students')
    total_faculty = models.IntegerField(null=True, blank=True, db_column='total_faculty')
    feedback = models.FloatField(null=True, blank=True, db_column='feedback')
    budget = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True, db_column='budget')
    hod_name = models.CharField(max_length=50, null=True, blank=True, db_column='hod_name')

    class Meta:
        managed = False
        db_table = 'DEPARTMENT'


class Student(models.Model):
    student_id = models.IntegerField(primary_key=True, db_column='student_id')
    name = models.CharField(max_length=50, db_column='name')
    email = models.CharField(max_length=100, unique=True, null=True, blank=True, db_column='email')
    phone = models.BigIntegerField(unique=True, null=True, blank=True, db_column='phone')
    dob = models.DateField(null=True, blank=True, db_column='dob')
    dept = models.ForeignKey(
        Department,
        on_delete=models.DO_NOTHING,
        db_column='dept_id',
        related_name='students',
    )
    age = models.IntegerField(null=True, blank=True, db_column='age')
    gender = models.CharField(max_length=10, null=True, blank=True, default='other', db_column='gender')

    class Meta:
        managed = False
        db_table = 'student'


class Faculty(models.Model):
    faculty_id = models.IntegerField(primary_key=True, db_column='faculty_id')
    dept = models.ForeignKey(
        Department,
        on_delete=models.DO_NOTHING,
        db_column='dept_id',
        related_name='faculty_members',
    )
    faculty_name = models.CharField(max_length=50, db_column='faculty_name')
    email = models.CharField(max_length=100, unique=True, null=True, blank=True, db_column='email')
    phone = models.BigIntegerField(null=True, blank=True, db_column='phone')
    salary = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True, db_column='salary')
    joining_date = models.DateField(null=True, blank=True, db_column='joining_date')

    class Meta:
        managed = False
        db_table = 'faculty'


class Course(models.Model):
    course_id = models.IntegerField(primary_key=True, db_column='course_id')
    course_Name = models.CharField(max_length=10, db_column='course_Name')
    COURSE_CODE = models.CharField(max_length=20, unique=True, db_column='COURSE_CODE')
    FEES = models.IntegerField(null=True, blank=True, db_column='FEES')
    INSTRUCTOR_NAME = models.CharField(max_length=50, db_column='INSTRUCTOR_NAME')
    TOTAL_STUDENTS = models.IntegerField(null=True, blank=True, default=0, db_column='TOTAL_STUDENTS')

    class Meta:
        managed = False
        db_table = 'COURSE'


class Subject(models.Model):
    subject_id = models.IntegerField(primary_key=True, db_column='subject_id')
    subject_name = models.CharField(max_length=50, unique=True, null=True, blank=True, db_column='subject_name')
    student_name = models.CharField(max_length=50, db_column='student_name')
    faculty_name = models.CharField(max_length=50, null=True, blank=True, db_column='faculty_name')
    marks = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True, db_column='marks')
    semester = models.IntegerField(null=True, blank=True, db_column='semester')
    student = models.ForeignKey(
        Student,
        on_delete=models.DO_NOTHING,
        db_column='student_id',
        related_name='subjects',
    )
    lec_time = models.IntegerField(null=True, blank=True, default=1, db_column='lec_time')
    faculty = models.ForeignKey(
        Faculty,
        on_delete=models.DO_NOTHING,
        db_column='faculty_id',
        related_name='subjects',
    )
    course = models.ForeignKey(
        Course,
        on_delete=models.DO_NOTHING,
        db_column='course_id',
        related_name='subjects',
    )

    class Meta:
        managed = False
        db_table = 'subjects'


class Classroom(models.Model):
    CLASS_ID = models.IntegerField(primary_key=True, db_column='CLASS_ID')
    student = models.ForeignKey(
        Student,
        on_delete=models.DO_NOTHING,
        db_column='student_id',
        related_name='classrooms',
    )
    CLASS_NAME = models.CharField(max_length=20, db_column='CLASS_NAME')
    ROOM_NUMBER = models.IntegerField(unique=True, null=True, blank=True, db_column='ROOM_NUMBER')
    BUILDING_NAME = models.CharField(max_length=50, db_column='BUILDING_NAME')
    CAPACITY = models.IntegerField(null=True, blank=True, db_column='CAPACITY')
    FLOOR_NUMBER = models.IntegerField(null=True, blank=True, db_column='FLOOR_NUMBER')
    COURSE_NAME = models.CharField(max_length=50, db_column='COURSE_NAME')

    class Meta:
        managed = False
        db_table = 'CLASSROOM'


class Enrollment(models.Model):
    enrollment_id = models.IntegerField(primary_key=True, db_column='enrollment_id')
    student_name = models.CharField(max_length=20, db_column='student_name')
    applying_date = models.DateField(null=True, blank=True, db_column='applying_date')
    course = models.ForeignKey(
        Course,
        on_delete=models.DO_NOTHING,
        db_column='course_id',
        related_name='enrollments',
    )
    semester = models.IntegerField(null=True, blank=True, db_column='semester')
    student = models.ForeignKey(
        Student,
        on_delete=models.DO_NOTHING,
        db_column='student_id',
        related_name='enrollments',
    )
    fees_paid = models.BooleanField(null=True, blank=True, db_column='fees_paid')

    class Meta:
        managed = False
        db_table = 'enrollment'
        constraints = [
            models.UniqueConstraint(fields=['student', 'course'], name='unique_enrollment_student_course'),
        ]


class Fees(models.Model):
    fees_id = models.IntegerField(primary_key=True, db_column='fees_id')
    student_name = models.CharField(max_length=20, db_column='student_name')
    student = models.ForeignKey(
        Student,
        on_delete=models.DO_NOTHING,
        null=True,
        blank=True,
        db_column='student_id',
        related_name='fees',
    )
    amount = models.IntegerField(null=True, blank=True, default=101010, db_column='amount')
    fees_paid = models.BooleanField(null=True, blank=True, db_column='fees_paid')
    course_name = models.CharField(max_length=20, null=True, blank=True, db_column='course_name')
    payment_date = models.DateField(null=True, blank=True, db_column='payment_date')
    payment_method = models.CharField(max_length=20, db_column='payment_method')

    class Meta:
        managed = False
        db_table = 'fees'


class Examination(models.Model):
    exam_id = models.IntegerField(primary_key=True, db_column='exam_id')
    student = models.ForeignKey(
        Student,
        on_delete=models.DO_NOTHING,
        db_column='student_id',
        related_name='examinations',
    )
    exam_name = models.CharField(max_length=100, db_column='exam_name')
    subject = models.ForeignKey(
        Subject,
        on_delete=models.DO_NOTHING,
        db_column='subject_id',
        related_name='examinations',
    )
    exam_date = models.DateField(null=True, blank=True, db_column='exam_date')
    total_marks = models.IntegerField(db_column='total_marks')
    passing_marks = models.IntegerField(db_column='passing_marks')
    exam_type = models.CharField(max_length=50, null=True, blank=True, db_column='exam_type')

    class Meta:
        managed = False
        db_table = 'Examination'


class Result(models.Model):
    result_id = models.IntegerField(primary_key=True, db_column='result_id')
    student = models.ForeignKey(
        Student,
        on_delete=models.DO_NOTHING,
        db_column='student_id',
        related_name='results',
    )
    exam = models.ForeignKey(
        Examination,
        on_delete=models.DO_NOTHING,
        db_column='exam_id',
        related_name='results',
    )
    student_Fname = models.CharField(max_length=200, db_column='student_Fname')
    student_Lname = models.CharField(max_length=200, db_column='student_Lname')
    Student_department = models.CharField(max_length=200, null=True, blank=True, db_column='Student_department')
    Semester = models.CharField(max_length=200, null=True, blank=True, db_column='Semester')
    Subject_name = models.CharField(max_length=200, db_column='Subject_name')
    marks_obtained = models.DecimalField(max_digits=10, decimal_places=0, null=True, blank=True, db_column='marks_obtained')
    max_marks = models.IntegerField(null=True, blank=True, db_column='max_marks')
    Grade = models.CharField(max_length=200, null=True, blank=True, db_column='Grade')

    class Meta:
        managed = False
        db_table = 'Result'


class Library(models.Model):
    issue_id = models.IntegerField(primary_key=True, db_column='issue_id')
    student = models.ForeignKey(
        Student,
        on_delete=models.DO_NOTHING,
        db_column='student_id',
        related_name='library_issues',
    )
    book_title = models.CharField(max_length=150, db_column='book_title')
    isbn = models.CharField(max_length=200, null=True, blank=True, db_column='isbn')
    issue_date = models.DateField(db_column='issue_date')
    due_date = models.DateField(db_column='due_date')
    return_status = models.CharField(max_length=200, null=True, blank=True, db_column='return_status')
    fine = models.CharField(max_length=200, null=True, blank=True, db_column='fine')

    class Meta:
        managed = False
        db_table = 'Library'


class Attendance(models.Model):
    attendance_id = models.IntegerField(primary_key=True, db_column='attendance_id')
    student = models.ForeignKey(
        Student,
        on_delete=models.DO_NOTHING,
        db_column='student_id',
        related_name='attendance_records',
    )
    subject = models.ForeignKey(
        Subject,
        on_delete=models.DO_NOTHING,
        db_column='subject_id',
        related_name='attendance_records',
    )
    attendance_date = models.DateField(db_column='attendance_date')
    status = models.CharField(max_length=20, null=True, blank=True, default='Present', db_column='status')
    total_lectures = models.IntegerField(null=True, blank=True, db_column='total_lectures')
    remarks = models.CharField(max_length=100, null=True, blank=True, db_column='remarks')

    class Meta:
        managed = False
        db_table = 'Attendance'


class Assignment(models.Model):
    assignment_id = models.IntegerField(primary_key=True, db_column='assignment_id')
    subject = models.ForeignKey(
        Subject,
        on_delete=models.DO_NOTHING,
        db_column='subject_id',
        related_name='assignments',
    )
    faculty = models.ForeignKey(
        Faculty,
        on_delete=models.DO_NOTHING,
        db_column='faculty_id',
        related_name='assignments',
    )
    assignment_name = models.CharField(max_length=100, db_column='assignment_name')
    description = models.TextField(null=True, blank=True, db_column='description')
    assigned_date = models.DateField(db_column='assigned_date')
    submission_date = models.DateField(null=True, blank=True, db_column='submission_date')
    total_marks = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True, db_column='total_marks')
    status = models.CharField(max_length=20, null=True, blank=True, default='Pending', db_column='status')

    class Meta:
        managed = False
        db_table = 'Assignment'


class Hostel(models.Model):
    hostel_id = models.IntegerField(primary_key=True, db_column='hostel_id')
    student = models.OneToOneField(
        Student,
        on_delete=models.DO_NOTHING,
        db_column='student_id',
        related_name='hostel',
    )
    hostel_name = models.CharField(max_length=100, db_column='hostel_name')
    room_number = models.IntegerField(db_column='room_number')
    room_type = models.CharField(max_length=30, null=True, blank=True, default='Single', db_column='room_type')
    monthly_fees = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True, db_column='monthly_fees')
    joining_date = models.DateField(db_column='joining_date')
    hostel_status = models.CharField(max_length=20, null=True, blank=True, default='Active', db_column='hostel_status')

    class Meta:
        managed = False
        db_table = 'Hostel'
