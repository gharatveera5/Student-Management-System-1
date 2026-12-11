const departments = [
  { dept_id: 1, dept_name: 'Computer Science', total_students: 5, total_faculty: 3, budget: 850000, hod_name: 'Dr. Ananya Rao' },
  { dept_id: 2, dept_name: 'Information Technology', total_students: 5, total_faculty: 3, budget: 720000, hod_name: 'Prof. Vikram Shah' },
  { dept_id: 3, dept_name: 'Mechanical Engineering', total_students: 5, total_faculty: 2, budget: 790000, hod_name: 'Dr. Meera Nair' },
  { dept_id: 4, dept_name: 'Civil Engineering', total_students: 5, total_faculty: 2, budget: 680000, hod_name: 'Prof. Arjun Menon' },
  { dept_id: 5, dept_name: 'Business Administration', total_students: 5, total_faculty: 2, budget: 640000, hod_name: 'Dr. Sara Khan' },
];

const studentNames = [
  ['Aarav Sharma', 'male'], ['Diya Patel', 'female'], ['Kabir Mehta', 'male'], ['Ananya Iyer', 'female'], ['Vivaan Desai', 'male'],
  ['Aditi Kulkarni', 'female'], ['Ishaan Verma', 'male'], ['Saanvi Reddy', 'female'], ['Reyansh Gupta', 'male'], ['Myra Joshi', 'female'],
  ['Arjun Nair', 'male'], ['Kiara Shah', 'female'], ['Advik Rao', 'male'], ['Anika Menon', 'female'], ['Dhruv Kapoor', 'male'],
  ['Ira Choudhary', 'female'], ['Rohan Das', 'male'], ['Tara Fernandes', 'female'], ['Neil Thomas', 'male'], ['Zoya Khan', 'female'],
  ['Yash Malhotra', 'male'], ['Mira Banerjee', 'female'], ['Kian Sethi', 'male'], ['Riya Pillai', 'female'], ['Atharv Bose', 'male'],
];

const students = studentNames.map(([name, gender], index) => {
  const student_id = 1001 + index;
  const dept_id = Math.floor(index / 5) + 1;
  return {
    student_id,
    name,
    email: `${name.toLowerCase().replaceAll(' ', '.')}@students.example.edu`,
    phone: `98${String(76543210 + index).padStart(8, '0')}`,
    dob: `${2004 + (index % 3)}-${String((index % 12) + 1).padStart(2, '0')}-${String((index % 27) + 1).padStart(2, '0')}`,
    dept_id,
    age: 19 + (index % 4),
    gender,
    status: 'Enrolled',
  };
});

const faculty = [
  { faculty_id: 201, dept_id: 1, faculty_name: 'Dr. Ananya Rao', email: 'ananya.rao@example.edu', phone: '9876500201', salary: 82000, joining_date: '2017-06-12' },
  { faculty_id: 202, dept_id: 1, faculty_name: 'Prof. Kunal Sen', email: 'kunal.sen@example.edu', phone: '9876500202', salary: 71000, joining_date: '2019-08-01' },
  { faculty_id: 203, dept_id: 1, faculty_name: 'Dr. Leela Krishnan', email: 'leela.krishnan@example.edu', phone: '9876500203', salary: 79000, joining_date: '2018-01-15' },
  { faculty_id: 204, dept_id: 2, faculty_name: 'Prof. Vikram Shah', email: 'vikram.shah@example.edu', phone: '9876500204', salary: 76000, joining_date: '2016-07-04' },
  { faculty_id: 205, dept_id: 2, faculty_name: 'Dr. Neha Bhat', email: 'neha.bhat@example.edu', phone: '9876500205', salary: 74000, joining_date: '2020-02-10' },
  { faculty_id: 206, dept_id: 2, faculty_name: 'Prof. Sameer Kulkarni', email: 'sameer.kulkarni@example.edu', phone: '9876500206', salary: 69000, joining_date: '2021-06-21' },
  { faculty_id: 207, dept_id: 3, faculty_name: 'Dr. Meera Nair', email: 'meera.nair@example.edu', phone: '9876500207', salary: 81000, joining_date: '2015-11-02' },
  { faculty_id: 208, dept_id: 3, faculty_name: 'Prof. Joseph Mathew', email: 'joseph.mathew@example.edu', phone: '9876500208', salary: 70000, joining_date: '2022-01-03' },
  { faculty_id: 209, dept_id: 4, faculty_name: 'Prof. Arjun Menon', email: 'arjun.menon@example.edu', phone: '9876500209', salary: 73000, joining_date: '2018-09-17' },
  { faculty_id: 210, dept_id: 4, faculty_name: 'Dr. Kavita Rao', email: 'kavita.rao@example.edu', phone: '9876500210', salary: 77000, joining_date: '2017-04-24' },
  { faculty_id: 211, dept_id: 5, faculty_name: 'Dr. Sara Khan', email: 'sara.khan@example.edu', phone: '9876500211', salary: 84000, joining_date: '2014-07-07' },
  { faculty_id: 212, dept_id: 5, faculty_name: 'Prof. Ritesh Goyal', email: 'ritesh.goyal@example.edu', phone: '9876500212', salary: 72000, joining_date: '2020-08-19' },
];

const courses = [
  { course_id: 301, course_Name: 'BSc Computer', COURSE_CODE: 'BSC-CS', FEES: 68000, INSTRUCTOR_NAME: 'Dr. Ananya Rao', TOTAL_STUDENTS: 5 },
  { course_id: 302, course_Name: 'BSc IT', COURSE_CODE: 'BSC-IT', FEES: 65000, INSTRUCTOR_NAME: 'Prof. Vikram Shah', TOTAL_STUDENTS: 5 },
  { course_id: 303, course_Name: 'BTech Mech', COURSE_CODE: 'BTECH-ME', FEES: 82000, INSTRUCTOR_NAME: 'Dr. Meera Nair', TOTAL_STUDENTS: 5 },
  { course_id: 304, course_Name: 'BTech Civil', COURSE_CODE: 'BTECH-CE', FEES: 78000, INSTRUCTOR_NAME: 'Prof. Arjun Menon', TOTAL_STUDENTS: 5 },
  { course_id: 305, course_Name: 'BBA', COURSE_CODE: 'BBA-2026', FEES: 62000, INSTRUCTOR_NAME: 'Dr. Sara Khan', TOTAL_STUDENTS: 5 },
  { course_id: 306, course_Name: 'Data Science', COURSE_CODE: 'CERT-DS', FEES: 35000, INSTRUCTOR_NAME: 'Prof. Kunal Sen', TOTAL_STUDENTS: 18 },
  { course_id: 307, course_Name: 'Cyber Security', COURSE_CODE: 'CERT-CY', FEES: 38000, INSTRUCTOR_NAME: 'Dr. Neha Bhat', TOTAL_STUDENTS: 14 },
];

const attendance = [];
for (let index = 0; index < 75; index += 1) {
  const student = students[index % students.length];
  const course = courses[student.dept_id - 1];
  const statuses = ['Present', 'Present', 'Present', 'Absent', 'Late'];
  const day = (index % 25) + 1;
  attendance.push({
    attendance_id: 5001 + index,
    student_id: student.student_id,
    subject_id: 601 + (student.dept_id - 1),
    attendance_date: `2026-11-${String(day).padStart(2, '0')}`,
    status: statuses[(index * 7 + Math.floor(index / 5)) % statuses.length],
    total_lectures: 20,
    remarks: '',
    course_id: course.course_id,
  });
}

export const demoCollections = { department: departments, student: students, faculty, course: courses, attendance };
