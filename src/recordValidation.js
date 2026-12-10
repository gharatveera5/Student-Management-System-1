const positiveIntegerFields = new Set([
  'dept_id', 'student_id', 'faculty_id', 'course_id', 'subject_id', 'exam_id',
  'attendance_id', 'assignment_id', 'hostel_id', 'issue_id', 'fees_id',
  'enrollment_id', 'result_id', 'CLASS_ID',
]);
const positiveValueFields = new Set(['FEES', 'lec_time', 'CAPACITY', 'total_marks', 'monthly_fees']);

const uniqueFieldsByModule = {
  student: ['email', 'phone'],
  faculty: ['email'],
  subjects: ['subject_name'],
  classroom: ['ROOM_NUMBER'],
};

export function validateRecord({ module, data, form, editing }) {
  const required = (field) => field[2] === 'select' ? field[4] === true : field[3] === true;
  const missing = module.fields.find((field) => required(field) && !String(form[field[0]] ?? '').trim());
  if (missing) return `${missing[1]} is required.`;

  for (const field of module.fields) {
    if (field[2] !== 'number' || form[field[0]] === '' || form[field[0]] == null) continue;
    const value = Number(form[field[0]]);
    if (!Number.isFinite(value)) return `${field[1]} must be a valid number.`;
    if (value < 0) return `${field[1]} cannot be negative.`;
    if (positiveValueFields.has(field[0]) && value <= 0) return `${field[1]} must be greater than zero.`;
    if (field[0] === 'age' && value < 18) return 'Student age must be at least 18.';
    if (positiveIntegerFields.has(field[0]) && (!Number.isInteger(value) || value < 1)) return `${field[1]} must be a positive whole number.`;
  }

  const invalidEmail = module.fields.find((field) => field[2] === 'email' && form[field[0]] && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(form[field[0]]).trim()));
  if (invalidEmail) return `${invalidEmail[1]} must be a valid email address.`;
  if (module.key === 'library' && form.issue_date && form.due_date && form.due_date < form.issue_date) return 'Due date must be on or after the issue date.';
  if (module.key === 'assignment' && form.assigned_date && form.submission_date && form.submission_date < form.assigned_date) return 'Submission date must be on or after the assigned date.';
  if (module.key === 'examination' && Number(form.passing_marks) > Number(form.total_marks)) return 'Passing marks cannot be greater than total marks.';
  if (module.key === 'result' && form.marks_obtained !== '' && form.max_marks !== '' && Number(form.marks_obtained) > Number(form.max_marks)) return 'Marks obtained cannot exceed the maximum marks.';

  const records = data[module.key] || [];
  const idField = module.fields[0][0];
  if (records.some((row) => row !== editing && String(row[idField]) === String(form[idField]))) return `${module.fields[0][1]} already exists. Enter a unique value.`;
  if (module.key === 'course' && records.some((row) => row !== editing && String(row.COURSE_CODE).toLowerCase() === String(form.COURSE_CODE).toLowerCase())) return 'Course code already exists. Enter a unique course code.';

  for (const field of uniqueFieldsByModule[module.key] || []) {
    if (form[field] && records.some((row) => row !== editing && String(row[field]).toLowerCase() === String(form[field]).trim().toLowerCase())) {
      const label = module.fields.find((item) => item[0] === field)?.[1] || field;
      return `${label} already exists. Enter a unique value.`;
    }
  }
  if (module.key === 'enrollment' && records.some((row) => row !== editing && String(row.student_id) === String(form.student_id) && String(row.course_id) === String(form.course_id))) return 'This student is already enrolled in that course.';
  if (module.key === 'hostel' && records.some((row) => row !== editing && String(row.student_id) === String(form.student_id))) return 'This student already has a hostel record.';
  return '';
}

export function normalizeRecord(module, form) {
  const record = {};
  for (const field of module.fields) {
    const value = form[field[0]];
    if (value === '' || value == null) continue;
    record[field[0]] = field[2] === 'number' ? Number(value) : String(value).trim();
  }
  return record;
}
