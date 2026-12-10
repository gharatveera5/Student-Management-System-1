import { API_BASE_URL } from '../config.js';

// Keep collection paths and primary key fields in one place for every module.
export const API_ENDPOINTS = Object.freeze({
  department: { collection: '/departments', idField: 'dept_id' },
  student: { collection: '/students', idField: 'student_id' },
  faculty: { collection: '/faculty', idField: 'faculty_id' },
  course: { collection: '/courses', idField: 'course_id' },
  subjects: { collection: '/subjects', idField: 'subject_id' },
  classroom: { collection: '/classrooms', idField: 'CLASS_ID' },
  enrollment: { collection: '/enrollments', idField: 'enrollment_id' },
  fees: { collection: '/fees', idField: 'fees_id' },
  examination: { collection: '/examinations', idField: 'exam_id' },
  result: { collection: '/results', idField: 'result_id' },
  library: { collection: '/library', idField: 'issue_id' },
  attendance: { collection: '/attendance', idField: 'attendance_id' },
  assignment: { collection: '/assignments', idField: 'assignment_id' },
  hostel: { collection: '/hostels', idField: 'hostel_id' },
});

export function collectionUrl(moduleKey) {
  const endpoint = API_ENDPOINTS[moduleKey];
  if (!endpoint) throw new Error(`No API endpoint is configured for "${moduleKey}".`);
  return `${API_BASE_URL}${endpoint.collection}`;
}

export function recordUrl(moduleKey, id) {
  const endpoint = API_ENDPOINTS[moduleKey];
  if (!endpoint) throw new Error(`No API endpoint is configured for "${moduleKey}".`);
  return `${collectionUrl(moduleKey)}/${encodeURIComponent(id)}`;
}

export function recordIdField(moduleKey) {
  const endpoint = API_ENDPOINTS[moduleKey];
  if (!endpoint) throw new Error(`No API endpoint is configured for "${moduleKey}".`);
  return endpoint.idField;
}
