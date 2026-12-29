from rest_framework import serializers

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


class YesNoBooleanField(serializers.BooleanField):
    """Accepts JSON booleans as well as the frontend's 'Yes'/'No' strings."""

    def to_internal_value(self, data):
        if isinstance(data, str):
            lowered = data.strip().lower()
            if lowered == 'yes':
                return True
            if lowered == 'no':
                return False
        return super().to_internal_value(data)


class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = [
            'dept_id',
            'student_name',
            'dept_name',
            'total_students',
            'total_faculty',
            'feedback',
            'budget',
            'hod_name',
        ]


class StudentSerializer(serializers.ModelSerializer):
    dept_id = serializers.PrimaryKeyRelatedField(source='dept', queryset=Department.objects.all())

    class Meta:
        model = Student
        fields = [
            'student_id',
            'name',
            'email',
            'phone',
            'dob',
            'dept_id',
            'age',
            'gender',
        ]

    def validate_age(self, value):
        if value is not None and value < 18:
            raise serializers.ValidationError('Student age must be at least 18.')
        return value


class FacultySerializer(serializers.ModelSerializer):
    dept_id = serializers.PrimaryKeyRelatedField(source='dept', queryset=Department.objects.all())

    class Meta:
        model = Faculty
        fields = [
            'faculty_id',
            'dept_id',
            'faculty_name',
            'email',
            'phone',
            'salary',
            'joining_date',
        ]


class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = [
            'course_id',
            'course_Name',
            'COURSE_CODE',
            'FEES',
            'INSTRUCTOR_NAME',
            'TOTAL_STUDENTS',
        ]

    def validate_FEES(self, value):
        if value is not None and value <= 0:
            raise serializers.ValidationError('FEES must be greater than zero.')
        return value


class SubjectSerializer(serializers.ModelSerializer):
    student_id = serializers.PrimaryKeyRelatedField(source='student', queryset=Student.objects.all())
    faculty_id = serializers.PrimaryKeyRelatedField(source='faculty', queryset=Faculty.objects.all())
    course_id = serializers.PrimaryKeyRelatedField(source='course', queryset=Course.objects.all())

    class Meta:
        model = Subject
        fields = [
            'subject_id',
            'subject_name',
            'student_name',
            'faculty_name',
            'marks',
            'semester',
            'student_id',
            'lec_time',
            'faculty_id',
            'course_id',
        ]

    def validate_lec_time(self, value):
        if value is not None and value <= 0:
            raise serializers.ValidationError('Lecture time must be greater than zero.')
        return value


class ClassroomSerializer(serializers.ModelSerializer):
    student_id = serializers.PrimaryKeyRelatedField(source='student', queryset=Student.objects.all())

    class Meta:
        model = Classroom
        fields = [
            'CLASS_ID',
            'student_id',
            'CLASS_NAME',
            'ROOM_NUMBER',
            'BUILDING_NAME',
            'CAPACITY',
            'FLOOR_NUMBER',
            'COURSE_NAME',
        ]

    def validate_CAPACITY(self, value):
        if value is not None and value <= 0:
            raise serializers.ValidationError('Capacity must be greater than zero.')
        return value

    def validate_FLOOR_NUMBER(self, value):
        if value is not None and value < 0:
            raise serializers.ValidationError('Floor number cannot be negative.')
        return value


class EnrollmentSerializer(serializers.ModelSerializer):
    course_id = serializers.PrimaryKeyRelatedField(source='course', queryset=Course.objects.all())
    student_id = serializers.PrimaryKeyRelatedField(source='student', queryset=Student.objects.all())
    fees_paid = YesNoBooleanField(required=False, allow_null=True)

    class Meta:
        model = Enrollment
        fields = [
            'enrollment_id',
            'student_name',
            'applying_date',
            'course_id',
            'semester',
            'student_id',
            'fees_paid',
        ]


class FeesSerializer(serializers.ModelSerializer):
    student_id = serializers.PrimaryKeyRelatedField(
        source='student', queryset=Student.objects.all(), required=False, allow_null=True
    )
    fees_paid = YesNoBooleanField(required=False, allow_null=True)
    payment_method = serializers.ChoiceField(choices=['upi', 'debit card', 'cash', 'net banking'])

    class Meta:
        model = Fees
        fields = [
            'fees_id',
            'student_name',
            'student_id',
            'amount',
            'fees_paid',
            'course_name',
            'payment_date',
            'payment_method',
        ]


class ExaminationSerializer(serializers.ModelSerializer):
    student_id = serializers.PrimaryKeyRelatedField(source='student', queryset=Student.objects.all())
    subject_id = serializers.PrimaryKeyRelatedField(source='subject', queryset=Subject.objects.all())

    class Meta:
        model = Examination
        fields = [
            'exam_id',
            'student_id',
            'exam_name',
            'subject_id',
            'exam_date',
            'total_marks',
            'passing_marks',
            'exam_type',
        ]

    def validate(self, attrs):
        total = attrs.get('total_marks', getattr(self.instance, 'total_marks', None))
        passing = attrs.get('passing_marks', getattr(self.instance, 'passing_marks', None))
        if total is not None and total <= 0:
            raise serializers.ValidationError({'total_marks': 'Total marks must be greater than zero.'})
        if total is not None and passing is not None and passing > total:
            raise serializers.ValidationError({'passing_marks': 'Passing marks cannot be greater than total marks.'})
        return attrs


class ResultSerializer(serializers.ModelSerializer):
    student_id = serializers.PrimaryKeyRelatedField(source='student', queryset=Student.objects.all())
    exam_id = serializers.PrimaryKeyRelatedField(source='exam', queryset=Examination.objects.all())

    class Meta:
        model = Result
        fields = [
            'result_id',
            'student_id',
            'exam_id',
            'student_Fname',
            'student_Lname',
            'Student_department',
            'Semester',
            'Subject_name',
            'marks_obtained',
            'max_marks',
            'Grade',
        ]

    def validate(self, attrs):
        obtained = attrs.get('marks_obtained', getattr(self.instance, 'marks_obtained', None))
        maximum = attrs.get('max_marks', getattr(self.instance, 'max_marks', None))
        if obtained is not None and maximum is not None and obtained > maximum:
            raise serializers.ValidationError({'marks_obtained': 'Marks obtained cannot exceed maximum marks.'})
        return attrs


class LibrarySerializer(serializers.ModelSerializer):
    student_id = serializers.PrimaryKeyRelatedField(source='student', queryset=Student.objects.all())

    class Meta:
        model = Library
        fields = [
            'issue_id',
            'student_id',
            'book_title',
            'isbn',
            'issue_date',
            'due_date',
            'return_status',
            'fine',
        ]

    def validate(self, attrs):
        issue = attrs.get('issue_date', getattr(self.instance, 'issue_date', None))
        due = attrs.get('due_date', getattr(self.instance, 'due_date', None))
        if issue and due and due < issue:
            raise serializers.ValidationError({'due_date': 'Due date must be on or after the issue date.'})
        return attrs


class AttendanceSerializer(serializers.ModelSerializer):
    student_id = serializers.PrimaryKeyRelatedField(source='student', queryset=Student.objects.all())
    subject_id = serializers.PrimaryKeyRelatedField(source='subject', queryset=Subject.objects.all())

    class Meta:
        model = Attendance
        fields = [
            'attendance_id',
            'student_id',
            'subject_id',
            'attendance_date',
            'status',
            'total_lectures',
            'remarks',
        ]


class AssignmentSerializer(serializers.ModelSerializer):
    subject_id = serializers.PrimaryKeyRelatedField(source='subject', queryset=Subject.objects.all())
    faculty_id = serializers.PrimaryKeyRelatedField(source='faculty', queryset=Faculty.objects.all())

    class Meta:
        model = Assignment
        fields = [
            'assignment_id',
            'subject_id',
            'faculty_id',
            'assignment_name',
            'description',
            'assigned_date',
            'submission_date',
            'total_marks',
            'status',
        ]

    def validate(self, attrs):
        assigned = attrs.get('assigned_date', getattr(self.instance, 'assigned_date', None))
        submitted = attrs.get('submission_date', getattr(self.instance, 'submission_date', None))
        total = attrs.get('total_marks', getattr(self.instance, 'total_marks', None))
        if total is not None and total <= 0:
            raise serializers.ValidationError({'total_marks': 'Total marks must be greater than zero.'})
        if assigned and submitted and submitted < assigned:
            raise serializers.ValidationError({'submission_date': 'Submission date must be on or after assigned date.'})
        return attrs


class HostelSerializer(serializers.ModelSerializer):
    student_id = serializers.PrimaryKeyRelatedField(source='student', queryset=Student.objects.all())

    class Meta:
        model = Hostel
        fields = [
            'hostel_id',
            'student_id',
            'hostel_name',
            'room_number',
            'room_type',
            'monthly_fees',
            'joining_date',
            'hostel_status',
        ]

    def validate_monthly_fees(self, value):
        if value is not None and value <= 0:
            raise serializers.ValidationError('Monthly fees must be greater than zero.')
        return value
