import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard, GraduationCap, Building2, Users, BookOpen, DoorOpen,
  ClipboardList, Wallet, ClipboardCheck, Library, CalendarCheck, FileText,
  House, Search, Bell, Plus, Download, Pencil, Trash2, X, Menu,
  ChevronDown, Settings, CircleHelp, ArrowLeft, Home, AlertCircle,
  Activity, CalendarDays, Megaphone, Clock3, ArrowUpRight, Sparkles,
} from 'lucide-react';
import { normalizeRecord, validateRecord } from './recordValidation.js';
import { addRecord, editRecord, loadAllRecords, removeRecord, SEED_DATA_ENABLED } from './data/records.js';
import { getDashboardData } from './data/dashboard.js';

const modules = [
  { key: 'department', path: 'departments', label: 'Departments', icon: Building2, table: 'DEPARTMENT', fields: [['dept_id', 'Department ID', 'number', true], ['dept_name', 'Department name', 'text', true], ['total_students', 'Total students', 'number'], ['total_faculty', 'Total faculty', 'number'], ['feedback', 'Feedback', 'number'], ['budget', 'Budget', 'number'], ['hod_name', 'HOD name', 'text']] },
  { key: 'student', path: 'students', label: 'Students', icon: GraduationCap, table: 'STUDENT', fields: [['student_id', 'Student ID', 'number', true], ['name', 'Full name', 'text', true], ['email', 'Email', 'email'], ['phone', 'Phone', 'tel'], ['dob', 'Date of birth', 'date'], ['dept_id', 'Department ID', 'number', true], ['age', 'Age', 'number'], ['gender', 'Gender', 'select', ['other', 'male', 'female']]] },
  { key: 'faculty', path: 'faculty', label: 'Faculty', icon: Users, table: 'FACULTY', fields: [['faculty_id', 'Faculty ID', 'number', true], ['dept_id', 'Department ID', 'number', true], ['faculty_name', 'Faculty name', 'text', true], ['email', 'Email', 'email'], ['phone', 'Phone', 'tel'], ['salary', 'Salary', 'number'], ['joining_date', 'Joining date', 'date']] },
  { key: 'course', path: 'courses', label: 'Courses', icon: BookOpen, table: 'COURSE', fields: [['course_id', 'Course ID', 'number', true], ['course_Name', 'Course name', 'text', true], ['COURSE_CODE', 'Course code', 'text', true], ['FEES', 'Fees', 'number'], ['INSTRUCTOR_NAME', 'Instructor name', 'text', true], ['TOTAL_STUDENTS', 'Total students', 'number']] },
  { key: 'subjects', path: 'subjects', label: 'Subjects', icon: BookOpen, table: 'SUBJECTS', fields: [['subject_id', 'Subject ID', 'number', true], ['subject_name', 'Subject name', 'text'], ['student_name', 'Student name', 'text', true], ['faculty_name', 'Faculty name', 'text'], ['marks', 'Marks', 'number'], ['semester', 'Semester', 'number'], ['student_id', 'Student ID', 'number', true], ['lec_time', 'Lecture time', 'number'], ['faculty_id', 'Faculty ID', 'number', true], ['course_id', 'Course ID', 'number', true]] },
  { key: 'classroom', path: 'classrooms', label: 'Classrooms', icon: DoorOpen, table: 'CLASSROOM', fields: [['CLASS_ID', 'Class ID', 'number', true], ['student_id', 'Student ID', 'number', true], ['CLASS_NAME', 'Class name', 'text', true], ['ROOM_NUMBER', 'Room number', 'number'], ['BUILDING_NAME', 'Building name', 'text', true], ['CAPACITY', 'Capacity', 'number'], ['FLOOR_NUMBER', 'Floor number', 'number'], ['COURSE_NAME', 'Course name', 'text', true]] },
  { key: 'enrollment', path: 'enrollments', label: 'Enrollment', icon: ClipboardList, table: 'ENROLLMENT', fields: [['enrollment_id', 'Enrollment ID', 'number', true], ['student_name', 'Student name', 'text', true], ['applying_date', 'Applying date', 'date'], ['course_id', 'Course ID', 'number', true], ['semester', 'Semester', 'number'], ['student_id', 'Student ID', 'number', true], ['fees_paid', 'Fees paid', 'select', ['No', 'Yes']]] },
  { key: 'fees', path: 'fees', label: 'Fees', icon: Wallet, table: 'FEES', fields: [['fees_id', 'Fee ID', 'number', true], ['student_name', 'Student name', 'text', true], ['student_id', 'Student ID', 'number'], ['amount', 'Amount', 'number'], ['fees_paid', 'Fees paid', 'select', ['No', 'Yes']], ['course_name', 'Course name', 'text'], ['payment_date', 'Payment date', 'date'], ['payment_method', 'Payment method', 'select', ['upi', 'debit card', 'cash', 'net banking'], true]] },
  { key: 'examination', path: 'examinations', label: 'Examinations', icon: ClipboardCheck, table: 'EXAMINATION', fields: [['exam_id', 'Exam ID', 'number', true], ['student_id', 'Student ID', 'number', true], ['exam_name', 'Exam name', 'text', true], ['subject_id', 'Subject ID', 'number', true], ['exam_date', 'Exam date', 'date'], ['total_marks', 'Total marks', 'number', true], ['passing_marks', 'Passing marks', 'number', true], ['exam_type', 'Exam type', 'text']] },
  { key: 'result', path: 'results', label: 'Results', icon: FileText, table: 'RESULT', fields: [['result_id', 'Result ID', 'number', true], ['student_id', 'Student ID', 'number', true], ['exam_id', 'Exam ID', 'number', true], ['student_Fname', 'First name', 'text', true], ['student_Lname', 'Last name', 'text', true], ['Student_department', 'Department', 'text'], ['Semester', 'Semester', 'text'], ['Subject_name', 'Subject', 'text', true], ['marks_obtained', 'Marks obtained', 'number'], ['max_marks', 'Maximum marks', 'number'], ['Grade', 'Grade', 'text']] },
  { key: 'library', path: 'library', label: 'Library', icon: Library, table: 'LIBRARY', fields: [['issue_id', 'Issue ID', 'number', true], ['student_id', 'Student ID', 'number', true], ['book_title', 'Book title', 'text', true], ['isbn', 'ISBN', 'text'], ['issue_date', 'Issue date', 'date', true], ['due_date', 'Due date', 'date', true], ['return_status', 'Return status', 'text'], ['fine', 'Fine', 'text']] },
  { key: 'attendance', path: 'attendance', label: 'Attendance', icon: CalendarCheck, table: 'ATTENDANCE', fields: [['attendance_id', 'Attendance ID', 'number', true], ['student_id', 'Student ID', 'number', true], ['subject_id', 'Subject ID', 'number', true], ['attendance_date', 'Attendance date', 'date', true], ['status', 'Status', 'select', ['Present', 'Absent', 'Late']], ['total_lectures', 'Total lectures', 'number'], ['remarks', 'Remarks', 'text']] },
  { key: 'assignment', path: 'assignments', label: 'Assignments', icon: FileText, table: 'ASSIGNMENT', fields: [['assignment_id', 'Assignment ID', 'number', true], ['subject_id', 'Subject ID', 'number', true], ['faculty_id', 'Faculty ID', 'number', true], ['assignment_name', 'Assignment name', 'text', true], ['description', 'Description', 'text'], ['assigned_date', 'Assigned date', 'date', true], ['submission_date', 'Submission date', 'date'], ['total_marks', 'Total marks', 'number'], ['status', 'Status', 'select', ['Pending', 'Submitted', 'Reviewed']]] },
  { key: 'hostel', path: 'hostels', label: 'Hostel', icon: House, table: 'HOSTEL', fields: [['hostel_id', 'Hostel ID', 'number', true], ['student_id', 'Student ID', 'number', true], ['hostel_name', 'Hostel name', 'text', true], ['room_number', 'Room number', 'number', true], ['room_type', 'Room type', 'select', ['Single', 'Double', 'Triple']], ['monthly_fees', 'Monthly fees', 'number'], ['joining_date', 'Joining date', 'date', true], ['hostel_status', 'Hostel status', 'select', ['Active', 'Inactive']]] },
];

const emptyData = () => Object.fromEntries(modules.map((module) => [module.key, []]));

function pathFor(moduleKey) {
  const module = modules.find((item) => item.key === moduleKey);
  return module ? `/${module.path}` : '/dashboard';
}

function resolvePath(pathname) {
  if (pathname === '/') return { active: 'landing', found: true };
  if (pathname === '/login') return { active: 'login', found: true };
  if (pathname === '/register') return { active: 'register', found: true };
  if (pathname === '/dashboard') return { active: 'dashboard', found: true };
  const module = modules.find((item) => `/${item.path}` === pathname.replace(/\/$/, ''));
  return module ? { active: module.key, found: true } : { active: null, found: false };
}

function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [data, setData] = useState(emptyData);
  const [loading, setLoading] = useState(true);
  const [loadErrors, setLoadErrors] = useState({});
  const [operationError, setOperationError] = useState('');
  const [operationPending, setOperationPending] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState(false);
  const [utilityModal, setUtilityModal] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [formError, setFormError] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [activity, setActivity] = useState([]);
  const route = resolvePath(pathname);
  const active = route.active;
  const current = modules.find((module) => module.key === active);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    loadAllRecords().then((result) => {
      if (cancelled) return;
      setData(result.data);
      setLoadErrors(result.errors);
    }).catch((error) => {
      if (cancelled) return;
      setData(emptyData());
      setLoadErrors({ __global: error.message || 'Could not load records.' });
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [reloadKey]);

  useEffect(() => {
    const onPopState = () => { setPathname(window.location.pathname); setQuery(''); setMobileOpen(false); };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (path) => {
    if (window.location.pathname !== path) window.history.pushState({}, '', path);
    setPathname(path);
    setMobileOpen(false);
    setQuery('');
    setNotice('');
  };
  const rows = useMemo(() => current ? (data[active] || []).filter((row) => Object.values(row).some((value) => String(value ?? '').toLowerCase().includes(query.toLowerCase()))) : [], [current, data, active, query]);
  const retryLoad = () => { setOperationError(''); setReloadKey((key) => key + 1); };

  function openAdd() { setEditing(null); setForm({}); setFormError(''); setModal(true); }
  function openEdit(row) { setEditing(row); setForm({ ...row }); setFormError(''); setModal(true); }

  async function save(event) {
    event.preventDefault();
    if (!current) return;
    const submitted = { ...form, ...Object.fromEntries(new FormData(event.currentTarget).entries()) };
    const idField = current.fields[0][0];
    if (editing) submitted[idField] = editing[idField];
    const validationError = validateRecord({ module: current, data, form: submitted, editing });
    if (validationError) { setFormError(validationError); return; }
    const saved = normalizeRecord(current, submitted);
    setOperationPending(true);
    setOperationError('');
    try {
      const result = editing ? await editRecord(active, editing[idField], saved) : await addRecord(active, saved);
      setData((previous) => ({ ...previous, [active]: editing ? previous[active].map((row) => String(row[idField]) === String(editing[idField]) ? result : row) : [...(previous[active] || []), result] }));
      setActivity((previous) => [{ id: `${Date.now()}-${Math.random()}`, action: editing ? 'updated' : 'added', module: current.label, title: result.name || result.student_name || result.assignment_name || result.exam_name || result.dept_name || result.faculty_name || result.course_Name || `${current.label.replace(/s$/, '')} #${result[idField]}`, time: new Date() }, ...previous].slice(0, 8));
      setModal(false);
      setNotice(editing ? 'Record updated successfully.' : 'Record added successfully.');
    } catch (error) {
      setOperationError(error.message || 'The record could not be saved. Please try again.');
    } finally { setOperationPending(false); }
  }

  async function remove(row) {
    if (window.confirm('Delete this record? This action cannot be undone.')) {
      setOperationPending(true);
      setOperationError('');
      try {
        const idField = current.fields[0][0];
        await removeRecord(active, row[idField]);
        setData((previous) => ({ ...previous, [active]: previous[active].filter((item) => item !== row) }));
        setActivity((previous) => [{ id: `${Date.now()}-${Math.random()}`, action: 'deleted', module: current.label, title: row.name || row.student_name || row.assignment_name || row.exam_name || row.dept_name || row.faculty_name || row.course_Name || `${current.label.replace(/s$/, '')} #${row[idField]}`, time: new Date() }, ...previous].slice(0, 8));
        setNotice('Record deleted.');
      } catch (error) {
        setOperationError(error.message || 'The record could not be deleted. Please try again.');
      } finally { setOperationPending(false); }
    }
  }

  function downloadFile(name, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = name;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportCSV() {
    if (!current) return;
    try {
      const fields = current.fields.map((field) => field[0]);
      const escape = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
      const csv = [fields.map(escape).join(','), ...rows.map((row) => fields.map((key) => escape(row[key])).join(','))].join('\r\n');
      downloadFile(`${active}.csv`, `\uFEFF${csv}`, 'text/csv;charset=utf-8');
      setNotice(`${current.label} exported as CSV.`);
    } catch {
      setNotice('The CSV file could not be created. Please try again.');
    }
  }

  function exportBackup() {
    try {
      downloadFile('campusflow-backup.json', JSON.stringify(data, null, 2), 'application/json');
      setNotice('Backup downloaded successfully.');
      setUtilityModal('');
    } catch {
      setOperationError('The backup could not be created. Please try again.');
    }
  }

  function submitSearch(event) {
    event.preventDefault();
    if (!query.trim()) return;
    const term = query.trim();
    const moduleMatch = modules.find((module) => `${module.label} ${module.key} ${module.table}`.toLowerCase().includes(term.toLowerCase()));
    if (moduleMatch) { navigate(pathFor(moduleMatch.key)); return; }
    const dataMatch = modules.find((module) => (data[module.key] || []).some((row) => Object.values(row).some((value) => String(value ?? '').toLowerCase().includes(term.toLowerCase()))));
    const target = dataMatch || (current ? modules.find((module) => module.key === current.key) : modules.find((module) => module.key === 'student'));
    navigate(pathFor(target.key));
    setQuery(term);
  }

  const nav = <>
    <a className="brand" href="/dashboard" onClick={(event) => { event.preventDefault(); navigate('/dashboard'); }} aria-label="Campus Tour dashboard">
      <span className="brand-mark"><GraduationCap size={23} /></span><span><b>Campus <span>Tour</span></b><small>ADMIN PORTAL</small></span>
    </a>
    <div className="nav-label">WORKSPACE</div>
    <a className={`nav-item ${active === 'dashboard' ? 'active' : ''}`} href="/dashboard" onClick={(event) => { event.preventDefault(); navigate('/dashboard'); }}><LayoutDashboard size={18} /> Dashboard</a>
    <div className="nav-label">MANAGEMENT</div>
    {['student', 'attendance', 'course', 'department'].map((key) => { const module = modules.find((item) => item.key === key); return <a key={module.key} className={`nav-item ${active === module.key ? 'active' : ''}`} href={pathFor(module.key)} onClick={(event) => { event.preventDefault(); navigate(pathFor(module.key)); }}><module.icon size={18} />{module.label}</a>; })}
    <button className="nav-item" onClick={() => { navigate('/dashboard'); requestAnimationFrame(() => document.getElementById('analytics-section')?.scrollIntoView({ behavior: 'smooth' })); }}><Activity size={18} /> Reports</button>
    <div className="nav-label">CAMPUS MODULES</div>
    {modules.filter((module) => !['student', 'attendance', 'course', 'department'].includes(module.key)).map((module) => <a key={module.key} className={`nav-item ${active === module.key ? 'active' : ''}`} href={pathFor(module.key)} onClick={(event) => { event.preventDefault(); navigate(pathFor(module.key)); }}><module.icon size={18} />{module.label}</a>)}
    <div className="sidebar-bottom"><div className="help-card"><CircleHelp size={18} /><div><b>Need help?</b><small>Manage your campus easily.</small></div></div><button className="nav-item" onClick={() => setUtilityModal('settings')}><Settings size={18} /> Settings</button><button className="nav-item" onClick={() => navigate('/')}><ArrowLeft size={18} /> Logout</button></div>
  </>;

  if (!route.found) return <NotFound onHome={() => navigate('/dashboard')} onBack={() => window.history.back()} />;
  if (active === 'landing') return <CampusTourLanding onExplore={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })} onLogin={() => navigate('/login')} onRegister={() => navigate('/register')} onNavigate={navigate} data={data} loading={loading} loadErrors={loadErrors} />;
  if (active === 'login' || active === 'register') return <AdminAccessPage mode={active} onHome={() => navigate('/')} onDashboard={() => navigate('/dashboard')} onLogin={() => navigate('/login')} />;

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'show' : ''}`}>{nav}</aside>
    {mobileOpen && <button className="scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <main className="main">
      <header className="topbar"><div className="top-left"><button className="icon-btn mobile-menu" aria-label="Open navigation" onClick={() => setMobileOpen(!mobileOpen)}><Menu /></button><div className="breadcrumb"><a href="/dashboard" onClick={(event) => { event.preventDefault(); navigate('/dashboard'); }}>Workspace</a><span>/</span><b>{current?.label || 'Dashboard'}</b></div></div>
        <div className="top-actions"><form className="search-global" onSubmit={submitSearch}><Search size={16} /><input aria-label="Search modules" placeholder="Search modules..." value={query} onChange={(event) => setQuery(event.target.value)} /><button type="submit" className="search-submit">Go</button></form><button className="icon-btn notification" aria-label="Notifications" onClick={() => setUtilityModal('notifications')}><Bell size={19} /></button><div className="profile"><div className="avatar">AD</div><div><b>Admin User</b><small>Administrator</small></div><ChevronDown size={15} /></div></div>
      </header>
      <section className="content">
        {operationError && <div className="notice error-notice" role="alert"><AlertCircle size={17} />{operationError}<button className="notice-close" aria-label="Dismiss message" onClick={() => setOperationError('')}><X size={15} /></button></div>}
        {notice && <div className="notice success-notice" role="status">{notice}<button className="notice-close" aria-label="Dismiss message" onClick={() => setNotice('')}><X size={15} /></button></div>}
        {active === 'dashboard' ? <Dashboard data={data} dashboard={getDashboardData(data)} activity={activity} loading={loading} loadErrors={loadErrors} onRetry={retryLoad} navigate={navigate} openAdd={() => { navigate(pathFor('student')); openAdd(); }} /> : <ModulePage current={current} rows={rows} data={data} query={query} setQuery={setQuery} loading={loading} error={loadErrors[active] || loadErrors.__global} onRetry={retryLoad} operationPending={operationPending} openAdd={openAdd} openEdit={openEdit} remove={remove} exportCSV={exportCSV} />}
      </section>
    </main>
    {modal && current && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(false); }}><div className="modal" role="dialog" aria-modal="true" aria-labelledby="record-modal-title"><div className="modal-head"><div><h2 id="record-modal-title">{editing ? 'Edit' : 'Add'} {current.label.replace(/s$/, '')}</h2><p>Enter the details below to {editing ? 'update' : 'create'} this record.</p></div><button className="icon-btn" aria-label="Close form" onClick={() => setModal(false)}><X size={19} /></button></div>
      <form onSubmit={save} noValidate><div className="form-grid">{current.fields.map((field) => { const required = field[2] === 'select' ? field[4] === true : field[3] === true; return <label key={field[0]}>{field[1]}{required && <em> *</em>}{field[2] === 'select' ? <select name={field[0]} required={required} value={form[field[0]] ?? ''} onChange={(event) => { setFormError(''); setForm((previous) => ({ ...previous, [field[0]]: event.target.value })); }}><option value="">Select {field[1]}</option>{field[3].map((option) => <option key={option} value={option}>{option}</option>)}</select> : <input name={field[0]} type={field[2]} step={field[2] === 'number' ? 'any' : undefined} required={required} min={field[0] === 'age' ? 18 : field[2] === 'number' ? 0 : undefined} disabled={Boolean(editing && field === current.fields[0])} value={form[field[0]] ?? ''} onChange={(event) => { setFormError(''); setForm((previous) => ({ ...previous, [field[0]]: event.target.value })); }} placeholder={`Enter ${field[1].toLowerCase()}`} />}</label>; })}</div>
        {formError && <div className="form-error" role="alert"><AlertCircle size={15} />{formError}</div>}
        <div className="modal-actions"><button type="button" className="secondary" onClick={() => setModal(false)}>Cancel</button><button type="submit" className="primary" disabled={operationPending}>{operationPending ? 'Savingâ€¦' : editing ? 'Save changes' : 'Create record'}</button></div>
      </form></div></div>}
    {utilityModal && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setUtilityModal(''); }}><div className="utility-modal" role="dialog" aria-modal="true" aria-labelledby="utility-title"><div className="modal-head"><div><h2 id="utility-title">{utilityModal === 'settings' ? 'Settings' : 'Notifications'}</h2><p>{utilityModal === 'settings' ? 'Manage your record data.' : 'Youâ€™re all caught up.'}</p></div><button className="icon-btn" aria-label="Close dialog" onClick={() => setUtilityModal('')}><X size={19} /></button></div><div className="utility-content">{utilityModal === 'settings' ? <><div className="setting-row"><div><b>Data source</b><small>{SEED_DATA_ENABLED ? 'Demo records saved in this browser.' : 'Records are loaded from the configured backend API.'}</small></div><span className="setting-badge">{SEED_DATA_ENABLED ? 'Sample data' : 'Backend API'}</span></div><div className="setting-row"><div><b>Export a backup</b><small>Download the currently loaded records as a JSON file.</small></div><button className="secondary" onClick={exportBackup}><Download size={15} /> Download</button></div></> : <div className="notification-empty"><Bell size={22} /><b>No new notifications</b><span>Updates about your campus will appear here.</span></div>}</div></div></div>}
  </div>;
}

function CampusTourLanding({ onExplore, onLogin, onRegister, onNavigate, data, loading, loadErrors }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const dashboard = getDashboardData(data);
  const features = [
    { icon: GraduationCap, title: 'Student Management', text: 'Keep student profiles, enrollment details, and records organized.', route: '/students' },
    { icon: Users, title: 'Faculty Management', text: 'Manage faculty information and connect staff with departments.', route: '/faculty' },
    { icon: CalendarCheck, title: 'Attendance', text: 'Record and review attendance information in one place.', route: '/attendance' },
    { icon: BookOpen, title: 'Courses', text: 'Bring course details and academic offerings together.', route: '/courses' },
    { icon: Library, title: 'Library', text: 'Track library items and student borrowing records.', route: '/library' },
    { icon: FileText, title: 'Assignments', text: 'Organize assignment records, due dates, and submissions.', route: '/assignments' },
    { icon: Megaphone, title: 'Events', text: 'Review upcoming examinations and academic deadlines.', route: '/dashboard' },
    { icon: CalendarDays, title: 'Academic Calendar', text: 'See scheduled exams and assignment deadlines together.', route: '/dashboard' },
  ];
  const stats = [
    { label: 'Students', key: 'student', value: dashboard.totalStudents, icon: GraduationCap },
    { label: 'Faculty', key: 'faculty', value: dashboard.totalFaculty, icon: Users },
    { label: 'Departments', key: 'department', value: dashboard.totalDepartments, icon: Building2 },
    { label: 'Courses', key: 'course', value: dashboard.totalCourses, icon: BookOpen },
  ];
  const valueFor = (stat) => loading ? '…' : loadErrors[stat.key] || loadErrors.__global ? '—' : stat.value.toLocaleString();
  return <main className="landing-shell ct-landing">
    <header className="landing-nav ct-nav"><a className="landing-brand ct-brand" href="#home" aria-label="Campus Tour home"><span className="landing-brand-mark"><GraduationCap size={22} /></span><span>Campus <b>Tour</b><small>COLLEGE MANAGEMENT</small></span></a><nav className={`landing-links ct-nav-links ${menuOpen ? 'open' : ''}`} aria-label="Main navigation"><a href="#home" onClick={() => setMenuOpen(false)}>Home</a><a href="#features" onClick={() => setMenuOpen(false)}>Features</a><a href="#about" onClick={() => setMenuOpen(false)}>About</a><a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a></nav><div className="landing-auth"><button className="landing-login" onClick={onLogin}>Login</button><button className="ct-register" onClick={onRegister}>Register</button><button className="ct-menu-toggle" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}><Menu size={19} /></button></div></header>
    <section className="landing-hero ct-hero" id="home"><div className="ct-hero-copy"><div className="landing-eyebrow"><span /> CAMPUS LIFE, CONNECTED</div><h1>Your Campus.<br />One Digital Destination.</h1><p className="landing-lede">Smarter campus management, connected students, empowered faculty and seamless academic experiences — all in one place.</p><div className="landing-hero-actions"><button className="landing-primary" onClick={onExplore}>Explore Campus <ArrowUpRight size={17} /></button><button className="landing-secondary" onClick={onLogin}>Admin Login</button></div><div className="ct-trusted"><span>Everything your campus needs, in one platform.</span><div className="ct-trusted-items"><i><GraduationCap size={15} /> Students</i><i><Users size={15} /> Faculty</i><i><CalendarCheck size={15} /> Attendance</i><i><BookOpen size={15} /> Courses</i><i><Library size={15} /> Library</i><i><FileText size={15} /> Assignments</i></div></div></div><div className="ct-photo-wrap" aria-hidden="true"><img className="ct-hero-photo" src="https://images.unsplash.com/photo-1774600787310-6f9559d9bdac?auto=format&amp;fit=crop&amp;fm=jpg&amp;q=85&amp;w=2400" alt="" fetchPriority="high" onError={(event) => { event.currentTarget.style.display = 'none'; }} /><div className="ct-photo-overlay" /></div></section>
    <section className="ct-stats" aria-labelledby="ct-stats-title"><div className="ct-stats-intro"><div className="section-kicker">CAMPUS AT A GLANCE</div><h2 id="ct-stats-title">A clearer view of your institution.</h2><p>Counts reflect the records currently available to the application.</p></div><div className="ct-stats-grid">{stats.map((stat) => <article className="ct-stat" key={stat.key}><span className="ct-stat-icon"><stat.icon size={18} /></span><b>{valueFor(stat)}</b><small>{stat.label}</small></article>)}</div>{(SEED_DATA_ENABLED || Object.keys(loadErrors).length > 0) && <p className="ct-stats-note" role="status">{SEED_DATA_ENABLED ? 'Demo figures from sample records; these are not live institution totals.' : 'Some figures are unavailable because the backend could not return those records.'}</p>}</section>
    <section className="landing-features ct-features" id="features"><div className="landing-section-intro"><div className="section-kicker">THE CAMPUS TOUR PLATFORM</div><h2>Everything your campus needs, connected.</h2><p>Explore the tools available in the college management workspace.</p></div><div className="landing-feature-grid">{features.map((feature, index) => <button type="button" className="landing-feature ct-feature" key={feature.title} onClick={() => onNavigate(feature.route)}><span className={`landing-feature-icon ct-feature-icon ct-icon-${index % 4}`}><feature.icon size={20} /></span><h3>{feature.title}</h3><p>{feature.text}</p><span className="landing-feature-link">Explore <ArrowUpRight size={14} /></span></button>)}</div></section>
    <section className="landing-about ct-about" id="about"><div className="landing-about-icon"><LayoutDashboard size={24} /></div><div><div className="section-kicker">ABOUT CAMPUS TOUR</div><h2>College administration, brought into one platform.</h2><p>Campus Tour helps teams manage student and faculty records, attendance, courses, and other academic operations through a connected workspace. Existing records continue to come from the configured data source, so campus information stays grounded in the backend.</p></div><button className="landing-secondary" onClick={onLogin}>Admin access <ArrowUpRight size={15} /></button></section>
    <section className="landing-contact ct-contact" id="contact"><div><div className="section-kicker">CONTACT</div><h2>Let’s make campus operations simpler.</h2><p>For access or institution-specific questions, contact your college administrator. Configure your institution’s official contact details before publishing this page.</p></div><button className="landing-primary" onClick={onLogin}>Admin Login <ArrowUpRight size={16} /></button></section>
    <footer className="landing-footer ct-footer"><a className="landing-footer-brand ct-footer-brand" href="#home">Campus <span>Tour</span></a><span>College management, connected.</span><nav aria-label="Footer navigation"><a href="#home">Home</a><a href="#about">About</a><a href="#features">Features</a><a href="#contact">Contact</a><button onClick={onLogin}>Login</button></nav><small>Contact: institution details to be configured · © {new Date().getFullYear()} Campus Tour</small></footer>
  </main>;
}

function AdminAccessPage({ mode, onHome, onDashboard, onLogin }) {
  const isLogin = mode === 'login';
  return <main className="ct-login-page"><a className="landing-brand ct-brand" href="/" onClick={(event) => { event.preventDefault(); onHome(); }} aria-label="Campus Tour home"><span className="landing-brand-mark"><GraduationCap size={22} /></span><span>Campus <b>Tour</b><small>COLLEGE MANAGEMENT</small></span></a><section className="ct-login-card"><span className="ct-login-icon"><LayoutDashboard size={22} /></span><div className="section-kicker">{isLogin ? 'ADMINISTRATOR LOGIN' : 'REGISTER'}</div><h1>{isLogin ? 'Welcome to your campus workspace.' : 'Campus Tour accounts are not available yet.'}</h1><p>This project’s frontend is connected to a configurable records API, but no login, registration, or Django authentication endpoint is configured here. {isLogin ? 'Admin access cannot be verified by this page.' : 'Account creation cannot be completed until an authentication service is connected.'}</p><div className="ct-login-notice"><AlertCircle size={17} /><span>Connect your institution’s authentication service before using this application with protected data.</span></div>{isLogin && <button className="landing-primary" onClick={onDashboard}>Continue to admin workspace <ArrowUpRight size={16} /></button>}{!isLogin && <button className="landing-primary" onClick={onLogin}>Go to admin login <ArrowUpRight size={16} /></button>}<button className="ct-back-link" onClick={onHome}>Return to Campus Tour</button></section><small className="ct-login-foot">Campus Tour · Administrator portal</small></main>;
}

function Dashboard({ data, dashboard, activity, loading, loadErrors, onRetry, navigate, openAdd }) {
  const date = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date());
  const explicitStatuses = data.student.filter((student) => String(student.status || '').trim());
  const activeStudents = explicitStatuses.filter((student) => ['active', 'enrolled'].includes(String(student.status).toLowerCase())).length;
  const attendanceEntries = data.attendance.filter((record) => ['present', 'absent', 'late'].includes(String(record.status || '').toLowerCase()));
  const presentEntries = attendanceEntries.filter((record) => String(record.status).toLowerCase() === 'present').length;
  const attendanceRate = attendanceEntries.length ? Math.round((presentEntries / attendanceEntries.length) * 100) : null;
  const stats = [
    { label: 'Total students', value: dashboard.totalStudents, detail: 'Current student records', icon: GraduationCap, key: 'student', color: 'teal' },
    { label: 'Active students', value: explicitStatuses.length ? activeStudents : '—', detail: explicitStatuses.length ? 'Active or enrolled status' : 'Status data unavailable', icon: Users, key: 'student', color: 'blue' },
    { label: 'Total courses', value: dashboard.totalCourses, detail: 'Current course records', icon: BookOpen, key: 'course', color: 'gold' },
    { label: 'Attendance rate', value: attendanceRate === null ? '—' : `${attendanceRate}%`, detail: attendanceEntries.length ? `${presentEntries} present of ${attendanceEntries.length} records` : 'No attendance records', icon: CalendarCheck, key: 'attendance', color: 'slate' },
  ];
  const hasErrors = Object.keys(loadErrors).length > 0;
  const departmentCounts = data.department.map((department) => ({ label: department.dept_name, count: data.student.filter((student) => String(student.dept_id) === String(department.dept_id)).length }));
  const unassigned = data.student.filter((student) => !data.department.some((department) => String(department.dept_id) === String(student.dept_id))).length;
  if (unassigned) departmentCounts.push({ label: 'Unassigned department', count: unassigned });
  const maxCount = Math.max(1, ...departmentCounts.map((item) => item.count));
  const now = new Date();
  const upcoming = [
    ...data.examination.filter((item) => item.exam_date && new Date(`${item.exam_date}T23:59:59`) >= now).map((item) => ({ date: item.exam_date, title: item.exam_name || `Exam #${item.exam_id}`, type: 'Examination' })),
    ...data.assignment.filter((item) => item.submission_date && new Date(`${item.submission_date}T23:59:59`) >= now).map((item) => ({ date: item.submission_date, title: item.assignment_name || `Assignment #${item.assignment_id}`, type: 'Submission deadline' })),
  ].sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 4);
  const latestStudents = dashboard.recentStudents;
  return <>
    <div className="welcome hero-welcome"><div className="welcome-copy"><div className="eyebrow"><span className="eyebrow-line" /> CAMPUS OVERVIEW <span className="eyebrow-date">{date}</span></div><h1>Good morning, Admin <Sparkles size={19} /></h1><p>A clear view of the people and programs shaping your campus.</p></div><div className="welcome-visual"><img src="/campus-life.svg" alt="Students walking together across campus" /></div><div className="welcome-actions"><span className="data-mode"><span />{SEED_DATA_ENABLED ? 'Demo workspace' : 'Live connection'}</span><button className="primary" disabled={loading || Boolean(loadErrors.student)} onClick={openAdd}><Plus size={17} /> Add student</button></div></div>
    {hasErrors && <div className="notice error-notice" role="alert"><AlertCircle size={17} />Some records could not be loaded from the {SEED_DATA_ENABLED ? 'demo data store' : 'backend API'}. Retry to refresh the dashboard.<button className="secondary retry-button" onClick={onRetry}>Retry</button></div>}
    <div className="stats-grid">{stats.map((stat) => <button className="stat-card stat-card-button" key={stat.label} disabled={loading || Boolean(loadErrors[stat.key])} onClick={() => navigate(pathFor(stat.key))}><div className="stat-topline"><span className={`stat-icon ${stat.color}`}><stat.icon size={19} /></span><span className="stat-open"><ArrowUpRight size={15} /></span></div><div className="stat-value">{loading || loadErrors[stat.key] ? '—' : typeof stat.value === 'number' ? stat.value.toLocaleString() : stat.value}</div><div className="stat-label">{stat.label}</div><div className="stat-note">{stat.detail}</div></button>)}</div>
    <div className="dashboard-grid dashboard-primary-grid" id="analytics-section">
      <section className="panel analytics-panel"><div className="panel-head"><div><div className="section-kicker">STUDENT BODY</div><h2>Enrollment by department</h2><p>Current student records grouped by their department.</p></div><button className="subtle-link" disabled={loading || Boolean(loadErrors.student)} onClick={() => navigate(pathFor('student'))}>View students <ArrowUpRight size={14} /></button></div>
        {loading ? <LoadingState label="Loading enrollment data..." /> : loadErrors.student || loadErrors.department ? <ErrorState message={loadErrors.student || loadErrors.department} onRetry={onRetry} /> : data.student.length === 0 ? <div className="chart-empty"><div className="chart-empty-mark"><GraduationCap size={20} /></div><b>No enrollment data yet</b><span>Student counts by department will appear here as records are added.</span></div> : <div className="enrollment-chart">{departmentCounts.map((item, index) => <div className="chart-row" key={`${item.label}-${index}`}><div className="chart-label"><span title={item.label}>{item.label}</span><b>{item.count}</b></div><div className="chart-track"><div className={`chart-bar bar-${index % 4}`} style={{ width: `${Math.max(3, (item.count / maxCount) * 100)}%` }} /></div></div>)}<div className="chart-foot"><span><i /> {data.student.length.toLocaleString()} students represented</span><span>Based on current records</span></div></div>}
      </section>
      <section className="panel attendance-panel"><div className="panel-head"><div><div className="section-kicker">ATTENDANCE OVERVIEW</div><h2>Recorded attendance</h2><p>Distribution from available attendance entries.</p></div><button className="subtle-link" disabled={loading || Boolean(loadErrors.attendance)} onClick={() => navigate(pathFor('attendance'))}>View attendance <ArrowUpRight size={14} /></button></div>
        {loading ? <LoadingState label="Loading attendance records..." /> : loadErrors.attendance ? <ErrorState message={loadErrors.attendance} onRetry={onRetry} /> : !attendanceEntries.length ? <div className="chart-empty"><div className="chart-empty-mark"><CalendarCheck size={20} /></div><b>No attendance records yet</b><span>Attendance overview will be calculated after records are added.</span><button className="secondary" onClick={() => navigate(pathFor('attendance'))}>Open attendance</button></div> : <div className="attendance-chart"><div className="attendance-rate"><b>{attendanceRate}%</b><span>Present records</span></div>{[['Present', presentEntries, 'present'], ['Absent', attendanceEntries.filter((record) => String(record.status).toLowerCase() === 'absent').length, 'absent'], ['Late', attendanceEntries.filter((record) => String(record.status).toLowerCase() === 'late').length, 'late']].map(([label, count, tone]) => <div className="attendance-row" key={label}><div><span><i className={`attendance-dot ${tone}`} />{label}</span><b>{count}</b></div><div className="chart-track"><div className={`attendance-bar ${tone}`} style={{ width: `${Math.max(count ? 3 : 0, (count / attendanceEntries.length) * 100)}%` }} /></div></div>)}<small>{attendanceEntries.length} attendance entries available</small></div>}
      </section>
      <section className="panel activity-panel"><div className="panel-head"><div><div className="section-kicker">WORKSPACE LOG</div><h2>Recent activity</h2><p>Changes made during this session.</p></div><Activity size={17} className="panel-icon" /></div>
        {!activity.length ? <div className="activity-empty"><div className="activity-empty-mark"><Activity size={18} /></div><b>No recent changes</b><span>New records and updates will appear here as you work.</span></div> : <ol className="activity-list">{activity.slice(0, 5).map((item) => <li key={item.id}><span className={`activity-dot ${item.action}`} /><div><p><b>{item.title}</b> <span>{item.action} in {item.module}</span></p><small><Clock3 size={12} /> {new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(item.time)}</small></div></li>)}</ol>}
      </section>
    </div>
    <div className="dashboard-grid dashboard-secondary-grid">
      <section className="panel recent-panel"><div className="panel-head"><div><div className="section-kicker">LATEST RECORDS</div><h2>Student overview</h2><p>Recently added students in the current dataset.</p></div><button className="subtle-link" disabled={loading || Boolean(loadErrors.student)} onClick={() => navigate(pathFor('student'))}>All students <ArrowUpRight size={14} /></button></div><div className="table-wrap overview-table-wrap">{loading ? <LoadingState label="Loading student records..." /> : loadErrors.student ? <ErrorState message={loadErrors.student} onRetry={onRetry} /> : latestStudents.length ? <table className="overview-table"><thead><tr><th>STUDENT</th><th>DEPARTMENT</th><th>STUDENT ID</th><th>STATUS</th></tr></thead><tbody>{latestStudents.map((student) => { const department = data.department.find((item) => String(item.dept_id) === String(student.dept_id)); const initials = student.name?.split(' ').map((part) => part[0]).join('').slice(0, 2) || 'ST'; const status = student.status || 'Registered'; const positiveStatus = ['active', 'enrolled', 'registered'].includes(String(status).toLowerCase()); return <tr key={student.student_id}><td><div className="overview-person"><div className="student-avatar">{initials}</div><div className="student-main"><b>{student.name || 'Student record'}</b><span>{student.email || 'Email not provided'}</span></div></div></td><td>{department?.dept_name || 'Unassigned'}</td><td><span className="overview-id">#{student.student_id}</span></td><td><span className={`status-badge ${positiveStatus ? 'is-registered' : 'is-neutral'}`}><i />{status}</span></td></tr>; })}</tbody></table> : <div className="inline-empty">No students in this dataset yet.</div>}</div></section>
      <section className="panel calendar-panel"><div className="panel-head"><div><div className="section-kicker">ACADEMIC CALENDAR</div><h2>Upcoming deadlines</h2><p>From examinations and assignments.</p></div><CalendarDays size={17} className="panel-icon" /></div>
        {loading ? <LoadingState label="Checking academic dates..." /> : loadErrors.examination || loadErrors.assignment ? <ErrorState message={loadErrors.examination || loadErrors.assignment} onRetry={onRetry} /> : upcoming.length ? <div className="event-list">{upcoming.map((event, index) => <div className="event-row" key={`${event.type}-${event.title}-${event.date}`}><div className={`event-date event-${index % 3}`}><b>{new Date(`${event.date}T00:00:00`).toLocaleDateString('en', { day: '2-digit' })}</b><span>{new Date(`${event.date}T00:00:00`).toLocaleDateString('en', { month: 'short' })}</span></div><div><b>{event.title}</b><span>{event.type} · {new Date(`${event.date}T00:00:00`).toLocaleDateString('en', { weekday: 'short', year: 'numeric' })}</span></div></div>)}</div> : <div className="calendar-empty"><CalendarDays size={19} /><span>No upcoming examination or assignment dates.</span></div>}
      </section>
      <section className="panel announcements-panel"><div className="panel-head"><div><div className="section-kicker">CAMPUS BULLETIN</div><h2>Announcements</h2><p>Campus notices and important updates.</p></div><Megaphone size={17} className="panel-icon" /></div><div className="announcement-empty"><span className="announcement-mark"><Megaphone size={17} /></span><div><b>No announcements published</b><span>Announcements will appear here when a bulletin source is connected.</span></div></div></section>
    </div>
    <Footer />
  </>;
}
function ModulePage({ current, rows, data, query, setQuery, loading, error, onRetry, operationPending, openAdd, openEdit, remove, exportCSV }) {
  const [departmentFilter, setDepartmentFilter] = useState('');
  useEffect(() => setDepartmentFilter(''), [current.key]);
  const visibleRows = current.key === 'student' && departmentFilter ? rows.filter((row) => String(row.dept_id) === departmentFilter) : rows;
  return <>
    <div className="page-heading"><div><div className="eyebrow">MANAGEMENT / {current.table}</div><h1>{current.label}</h1><p>View and manage all {current.label.toLowerCase()} records.</p></div><button className="primary" disabled={loading || Boolean(error) || operationPending} onClick={openAdd}><Plus size={17} /> Add {current.label.replace(/s$/, '')}</button></div>
    <div className="panel records-panel"><div className="records-toolbar"><div className="record-count"><b>{loading ? 'â€¦' : visibleRows.length}</b> records <span>Â·</span> {current.table}</div><div className="toolbar-right"><div className="search-records"><Search size={16} /><input aria-label={`Search ${current.label}`} placeholder={`Search ${current.label.toLowerCase()}...`} value={query} onChange={(event) => setQuery(event.target.value)} />{query && <button className="search-clear" aria-label="Clear search" onClick={() => setQuery('')}><X size={14} /></button>}</div>{current.key === 'student' && <select className="student-department-filter" aria-label="Filter students by department" value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)}><option value="">All departments</option>{data.department.map((department) => <option key={department.dept_id} value={String(department.dept_id)}>{department.dept_name}</option>)}</select>}<button className="secondary" disabled={loading || Boolean(error)} onClick={exportCSV}><Download size={16} /> Export CSV</button></div></div>
      <div className="table-wrap">{loading ? <LoadingState label={`Loading ${current.label.toLowerCase()}â€¦`} /> : error ? <ErrorState message={error} onRetry={onRetry} /> : <table><thead><tr>{current.fields.map((field) => <th key={field[0]}>{field[1].toUpperCase()}</th>)}<th className="actions-head">ACTIONS</th></tr></thead><tbody>{visibleRows.map((row) => <tr key={row[current.fields[0][0]]}>{current.fields.map((field) => <td key={field[0]}>{['fees_paid', 'status', 'hostel_status', 'return_status'].includes(field[0]) ? <span className={`status ${['yes', 'present', 'active', 'submitted'].includes(String(row[field[0]]).toLowerCase()) ? 'good' : 'pending'}`}>{row[field[0]] || 'â€”'}</span> : row[field[0]] ?? 'â€”'}</td>)}<td><div className="row-actions"><button title="Edit record" aria-label="Edit record" disabled={operationPending} onClick={() => openEdit(row)}><Pencil size={15} /></button><button title="Delete record" aria-label="Delete record" disabled={operationPending} onClick={() => remove(row)}><Trash2 size={15} /></button></div></td></tr>)}{!visibleRows.length && <tr><td colSpan={current.fields.length + 1} className="empty"><div className="empty-icon"><Search size={22} /></div><b>{query || departmentFilter ? 'No matching records' : 'No records yet'}</b><span>{query || departmentFilter ? 'Try changing your search or department filter.' : 'Add a record to get started.'}</span></td></tr>}</tbody></table>}</div>
      {!loading && !error && <div className="table-footer">Showing <b>{visibleRows.length}</b> of <b>{(data[current.key] || []).length}</b> records <span>{SEED_DATA_ENABLED ? 'Demo data saved in this browser' : 'Connected to backend API'}</span></div>}</div>
    <Footer />
  </>;
}

function LoadingState({ label }) { return <div className="loading-state" role="status"><span className="loading-spinner" />{label}</div>; }
function ErrorState({ message, onRetry }) { return <div className="data-error-state" role="alert"><AlertCircle size={20} /><b>Records could not be loaded</b><span>{message}</span><button className="secondary" onClick={onRetry}>Try again</button></div>; }
function Footer() { return <div className="footer-note">Campus Tour College Management <span>â€¢</span> {SEED_DATA_ENABLED ? 'Sample data Â· saved in this browser' : 'Live data Â· connected to backend API'}</div>; }

function NotFound({ onHome, onBack }) {
  return <main className="not-found-page"><div className="not-found-card"><div className="not-found-mark"><GraduationCap size={24} /></div><div className="not-found-code">404</div><h1>We couldnâ€™t find that page</h1><p>The page may have moved, or the address may be incorrect. Head back to your workspace to continue.</p><div className="not-found-actions"><button className="secondary" onClick={onBack}><ArrowLeft size={16} /> Go back</button><button className="primary" onClick={onHome}><Home size={16} /> Go to dashboard</button></div><div className="not-found-brand">Campus<span>Tour</span> <i>Â·</i> College Management</div></div></main>;
}

export default App;
