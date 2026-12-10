export function getDashboardData(records) {
  return {
    totalStudents: records.student?.length ?? 0,
    totalFaculty: records.faculty?.length ?? 0,
    totalCourses: records.course?.length ?? 0,
    totalDepartments: records.department?.length ?? 0,
    recentStudents: (records.student || []).slice(-5).reverse(),
  };
}
