// Demo-only records. This module is used only when VITE_USE_SEED_DATA=true.
export const seedData = Object.freeze({
  student: Object.freeze([
    Object.freeze({ student_id: 1001, name: 'Aarav Sharma', email: 'aarav@example.com', phone: '9876543210', dept_id: 1, age: 20, gender: 'male' }),
    Object.freeze({ student_id: 1002, name: 'Diya Patel', email: 'diya@example.com', phone: '9876543211', dept_id: 2, age: 19, gender: 'female' }),
    Object.freeze({ student_id: 1003, name: 'Kabir Mehta', email: 'kabir@example.com', phone: '9876543212', dept_id: 1, age: 21, gender: 'male' }),
  ]),
  department: Object.freeze([
    Object.freeze({ dept_id: 1, dept_name: 'Computer Engineering', total_students: 120, total_faculty: 12, budget: 850000, hod_name: 'Dr. Rao' }),
    Object.freeze({ dept_id: 2, dept_name: 'Information Technology', total_students: 95, total_faculty: 9, budget: 720000, hod_name: 'Dr. Shah' }),
  ]),
  faculty: Object.freeze([
    Object.freeze({ faculty_id: 201, dept_id: 1, faculty_name: 'Dr. Rao', email: 'rao@example.com', salary: 75000 }),
    Object.freeze({ faculty_id: 202, dept_id: 2, faculty_name: 'Prof. Shah', email: 'shah@example.com', salary: 68000 }),
  ]),
  course: Object.freeze([
    Object.freeze({ course_id: 301, course_Name: 'B.E. Computer', COURSE_CODE: 'BE-COMP', FEES: 85000, INSTRUCTOR_NAME: 'Dr. Rao', TOTAL_STUDENTS: 65 }),
    Object.freeze({ course_id: 302, course_Name: 'B.E. IT', COURSE_CODE: 'BE-IT', FEES: 82000, INSTRUCTOR_NAME: 'Prof. Shah', TOTAL_STUDENTS: 55 }),
  ]),
});
