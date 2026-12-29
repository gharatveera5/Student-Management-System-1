from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

# trailing_slash=False matches existing frontend paths in src/api/endpoints.js
router = DefaultRouter(trailing_slash=False)
router.register(r'departments', views.DepartmentViewSet, basename='department')
router.register(r'students', views.StudentViewSet, basename='student')
router.register(r'faculty', views.FacultyViewSet, basename='faculty')
router.register(r'courses', views.CourseViewSet, basename='course')
router.register(r'subjects', views.SubjectViewSet, basename='subject')
router.register(r'classrooms', views.ClassroomViewSet, basename='classroom')
router.register(r'enrollments', views.EnrollmentViewSet, basename='enrollment')
router.register(r'fees', views.FeesViewSet, basename='fees')
router.register(r'examinations', views.ExaminationViewSet, basename='examination')
router.register(r'results', views.ResultViewSet, basename='result')
router.register(r'library', views.LibraryViewSet, basename='library')
router.register(r'attendance', views.AttendanceViewSet, basename='attendance')
router.register(r'assignments', views.AssignmentViewSet, basename='assignment')
router.register(r'hostels', views.HostelViewSet, basename='hostel')

urlpatterns = [
    path('health/', views.health_check, name='health-check'),
    path('', include(router.urls)),
]
