from django.db import IntegrityError, connection
from django.db.utils import DatabaseError, OperationalError
from rest_framework import status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response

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
from .serializers import (
    AssignmentSerializer,
    AttendanceSerializer,
    ClassroomSerializer,
    CourseSerializer,
    DepartmentSerializer,
    EnrollmentSerializer,
    ExaminationSerializer,
    FacultySerializer,
    FeesSerializer,
    HostelSerializer,
    LibrarySerializer,
    ResultSerializer,
    StudentSerializer,
    SubjectSerializer,
)


@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(_request):
    """Verify database connectivity without exposing credentials or internal errors."""
    try:
        with connection.cursor() as cursor:
            cursor.execute('SELECT 1')
            cursor.fetchone()
        return Response(
            {'success': True, 'data': {'status': 'ok', 'database': 'mysql'}},
            status=status.HTTP_200_OK,
        )
    except (OperationalError, DatabaseError):
        return Response(
            {'success': False, 'message': 'Database connection unavailable.'},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )


class BaseSmsViewSet(viewsets.ModelViewSet):
    """
    Admin-only CRUD ViewSet wrapping responses in the frontend's
    { "success": true, "data": ... } contract and mapping DB integrity errors to 409.
    """

    permission_classes = [IsAuthenticated, IsAdminUser]
    filter_fields = ()

    def get_queryset(self):
        queryset = super().get_queryset()
        for field in self.filter_fields:
            value = self.request.query_params.get(field)
            if value not in (None, ''):
                queryset = queryset.filter(**{field: value})
        return queryset

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        serializer = self.get_serializer(queryset, many=True)
        return Response({'success': True, 'data': serializer.data}, status=status.HTTP_200_OK)

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return Response({'success': True, 'data': serializer.data}, status=status.HTTP_200_OK)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            self.perform_create(serializer)
        except IntegrityError:
            return Response(
                {'success': False, 'message': 'Record conflicts with an existing unique or foreign-key constraint.'},
                status=status.HTTP_409_CONFLICT,
            )
        return Response({'success': True, 'data': serializer.data}, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        try:
            self.perform_update(serializer)
        except IntegrityError:
            return Response(
                {'success': False, 'message': 'Update conflicts with an existing unique or foreign-key constraint.'},
                status=status.HTTP_409_CONFLICT,
            )
        return Response({'success': True, 'data': serializer.data}, status=status.HTTP_200_OK)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        record_id = instance.pk
        try:
            self.perform_destroy(instance)
        except IntegrityError:
            return Response(
                {'success': False, 'message': 'Cannot delete record because related records depend on it.'},
                status=status.HTTP_409_CONFLICT,
            )
        return Response({'success': True, 'data': {'id': record_id}}, status=status.HTTP_200_OK)


class DepartmentViewSet(BaseSmsViewSet):
    queryset = Department.objects.all().order_by('dept_id')
    serializer_class = DepartmentSerializer


class StudentViewSet(BaseSmsViewSet):
    queryset = Student.objects.select_related('dept').all().order_by('student_id')
    serializer_class = StudentSerializer
    filter_fields = ('dept_id', 'gender')


class FacultyViewSet(BaseSmsViewSet):
    queryset = Faculty.objects.select_related('dept').all().order_by('faculty_id')
    serializer_class = FacultySerializer
    filter_fields = ('dept_id',)


class CourseViewSet(BaseSmsViewSet):
    queryset = Course.objects.all().order_by('course_id')
    serializer_class = CourseSerializer


class SubjectViewSet(BaseSmsViewSet):
    queryset = Subject.objects.select_related('student', 'faculty', 'course').all().order_by('subject_id')
    serializer_class = SubjectSerializer
    filter_fields = ('student_id', 'faculty_id', 'course_id', 'semester')


class ClassroomViewSet(BaseSmsViewSet):
    queryset = Classroom.objects.select_related('student').all().order_by('CLASS_ID')
    serializer_class = ClassroomSerializer
    filter_fields = ('student_id', 'BUILDING_NAME', 'FLOOR_NUMBER')


class EnrollmentViewSet(BaseSmsViewSet):
    queryset = Enrollment.objects.select_related('student', 'course').all().order_by('enrollment_id')
    serializer_class = EnrollmentSerializer
    filter_fields = ('student_id', 'course_id', 'semester')


class FeesViewSet(BaseSmsViewSet):
    queryset = Fees.objects.select_related('student').all().order_by('fees_id')
    serializer_class = FeesSerializer
    filter_fields = ('student_id', 'payment_method')


class ExaminationViewSet(BaseSmsViewSet):
    queryset = Examination.objects.select_related('student', 'subject').all().order_by('exam_id')
    serializer_class = ExaminationSerializer
    filter_fields = ('student_id', 'subject_id', 'exam_type')


class ResultViewSet(BaseSmsViewSet):
    queryset = Result.objects.select_related('student', 'exam').all().order_by('result_id')
    serializer_class = ResultSerializer
    filter_fields = ('student_id', 'exam_id', 'Semester', 'Grade')


class LibraryViewSet(BaseSmsViewSet):
    queryset = Library.objects.select_related('student').all().order_by('issue_id')
    serializer_class = LibrarySerializer
    filter_fields = ('student_id', 'return_status')


class AttendanceViewSet(BaseSmsViewSet):
    queryset = Attendance.objects.select_related('student', 'subject').all().order_by('attendance_id')
    serializer_class = AttendanceSerializer
    filter_fields = ('student_id', 'subject_id', 'status')


class AssignmentViewSet(BaseSmsViewSet):
    queryset = Assignment.objects.select_related('subject', 'faculty').all().order_by('assignment_id')
    serializer_class = AssignmentSerializer
    filter_fields = ('subject_id', 'faculty_id', 'status')


class HostelViewSet(BaseSmsViewSet):
    queryset = Hostel.objects.select_related('student').all().order_by('hostel_id')
    serializer_class = HostelSerializer
    filter_fields = ('student_id', 'room_type', 'hostel_status')
