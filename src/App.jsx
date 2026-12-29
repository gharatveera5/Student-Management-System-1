import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard, GraduationCap, Building2, Users, BookOpen, DoorOpen,
  ClipboardList, Wallet, ClipboardCheck, Library, CalendarCheck, FileText,
  House, Search, Bell, Plus, Download, Pencil, Trash2, X, Menu,
  ChevronDown, Settings, CircleHelp, ArrowLeft, Home, AlertCircle,
  Activity, CalendarDays, Megaphone, Clock3, ArrowUpRight, Sparkles,
  CheckCircle2, TrendingUp,
} from 'lucide-react';
import { normalizeRecord, validateRecord } from './recordValidation.js';
import { addRecord, editRecord, loadAllRecords, removeRecord, SEED_DATA_ENABLED, setDataSource } from './data/records.js';
import { getAttendanceTrend, getDashboardData } from './data/dashboard.js';
import LiquidEther from './components/LiquidEther.jsx';
import ScrollStack, { ScrollStackItem } from './components/ScrollStack.jsx';
import ColorBends from './components/ColorBends.jsx';
import MaskedHeading from './components/MaskedHeading.jsx';
import SimpleGraph from './components/SimpleGraph.jsx';
import LightRays from './components/LightRays.jsx';
import { CampusCrestSeal, CampusFlowLogo, DepartmentCrest } from './components/CampusLogos.jsx';
import { logoutSession, setAccessToken } from './api/auth.js';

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

const staticRoutes = new Map([
  ['/', 'landing'],
  ['/index.html', 'landing'],
  ['/login', 'login'],
  ['/register', 'register'],
  ['/dashboard', 'dashboard'],
]);

function resolvePath(pathname = '/') {
  const path = pathname.split(/[?#]/, 1)[0].replace(/\/+$/, '') || '/';
  const staticRoute = staticRoutes.get(path);
  if (staticRoute) return { active: staticRoute, found: true };
  const module = modules.find((item) => `/${item.path}` === path);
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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [activity, setActivity] = useState([]);
  const [authUser, setAuthUser] = useState(null);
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
    setProfileOpen(false);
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
    <a className="brand" href="/dashboard" onClick={(event) => { event.preventDefault(); navigate('/dashboard'); }} aria-label="CampusFlow dashboard">
      <span className="brand-mark"><CampusFlowLogo size={24} /></span><span><b>Campus<span>Flow</span></b><small>ADMIN PORTAL</small></span>
    </a>
    <div className="nav-label">WORKSPACE</div>
    <a className={`nav-item ${active === 'dashboard' ? 'active' : ''}`} href="/dashboard" onClick={(event) => { event.preventDefault(); navigate('/dashboard'); }}><LayoutDashboard size={18} /> Dashboard</a>
    <div className="nav-label">MANAGEMENT</div>
    {['student', 'attendance', 'course', 'department'].map((key) => { const module = modules.find((item) => item.key === key); return <a key={module.key} className={`nav-item ${active === module.key ? 'active' : ''}`} href={pathFor(module.key)} onClick={(event) => { event.preventDefault(); navigate(pathFor(module.key)); }}><module.icon size={18} />{module.label}</a>; })}
    <button className="nav-item" onClick={() => { navigate('/dashboard'); requestAnimationFrame(() => document.getElementById('analytics-section')?.scrollIntoView({ behavior: 'smooth' })); }}><Activity size={18} /> Reports</button>
    <div className="nav-label">CAMPUS MODULES</div>
    {modules.filter((module) => !['student', 'attendance', 'course', 'department'].includes(module.key)).map((module) => <a key={module.key} className={`nav-item ${active === module.key ? 'active' : ''}`} href={pathFor(module.key)} onClick={(event) => { event.preventDefault(); navigate(pathFor(module.key)); }}><module.icon size={18} />{module.label}</a>)}
    <div className="sidebar-bottom"><div className="help-card"><CircleHelp size={18} /><div><b>Need help?</b><small>Manage your campus easily.</small></div></div><button className="nav-item" onClick={() => setUtilityModal('settings')}><Settings size={18} /> Settings</button><button className="nav-item" onClick={() => navigate('/')}><Home size={18} /> Public landing page</button></div>
  </>;

  if (!route.found) return <NotFound onHome={() => navigate('/dashboard')} onBack={() => window.history.back()} />;
  if (active === 'landing') return <CampusTourLanding onExplore={() => navigate('/login')} onLogin={() => navigate('/login')} onNavigate={navigate} data={data} loading={loading} loadErrors={loadErrors} />;
  if (active === 'login' || active === 'register') return <AdminAccessPage mode={active} onHome={() => navigate('/')} onLogin={() => navigate('/login')} onAuthSuccess={(user) => { setAuthUser(user); navigate('/dashboard'); }} />;

  return <div className={`app-shell ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
    <aside className={`sidebar ${mobileOpen ? 'show' : ''}`}>{nav}</aside>
    {mobileOpen && <button className="scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <main className="main">
      <header className="topbar"><div className="top-left"><button className="icon-btn mobile-menu" aria-label={mobileOpen ? 'Close navigation' : 'Toggle sidebar'} onClick={() => { if (window.matchMedia('(max-width: 700px)').matches) setMobileOpen((open) => !open); else setSidebarCollapsed((collapsed) => !collapsed); }}><Menu /></button><div className="breadcrumb"><a href="/dashboard" onClick={(event) => { event.preventDefault(); navigate('/dashboard'); }}>Workspace</a><span>/</span><b>{current?.label || 'Dashboard'}</b></div></div>
        <div className="top-actions"><form className="search-global" onSubmit={submitSearch}><Search size={16} /><input aria-label="Search modules" placeholder="Search modules..." value={query} onChange={(event) => setQuery(event.target.value)} /><button type="submit" className="search-submit">Go</button></form><button className="icon-btn notification" aria-label="Notifications" onClick={() => setUtilityModal('notifications')}><Bell size={19} /></button><div className="profile-wrap"><button className="profile" aria-expanded={profileOpen} aria-haspopup="menu" onClick={() => setProfileOpen((open) => !open)}><div className="avatar">{authUser ? (authUser.full_name || authUser.email || 'WS').split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase() : 'WS'}</div><div><b>{authUser ? (authUser.full_name || authUser.email) : 'Workspace'}</b><small>{authUser ? (authUser.email || 'Authenticated') : 'Account access not configured'}</small></div><ChevronDown size={15} /></button>{profileOpen && <div className="profile-menu" role="menu"><button role="menuitem" onClick={() => { setProfileOpen(false); setUtilityModal('settings'); }}><Settings size={15} /> Workspace settings</button><button role="menuitem" onClick={() => navigate('/')}><Home size={15} /> Public landing page</button>{authUser ? <button role="menuitem" onClick={async () => { await logoutSession(); setAuthUser(null); navigate('/login'); }}><ArrowLeft size={15} /> Sign out</button> : <button role="menuitem" onClick={() => navigate('/login')}><ArrowLeft size={15} /> Login page</button>}</div>}</div></div>
      </header>
      <section className="content">
        <div key={active} className="page-transition">
        {operationError && <div className="notice error-notice" role="alert"><AlertCircle size={17} />{operationError}<button className="notice-close" aria-label="Dismiss message" onClick={() => setOperationError('')}><X size={15} /></button></div>}
        {notice && <div className="notice success-notice" role="status">{notice}<button className="notice-close" aria-label="Dismiss message" onClick={() => setNotice('')}><X size={15} /></button></div>}
        {active === 'dashboard' ? <Dashboard data={data} dashboard={getDashboardData(data)} activity={activity} loading={loading} loadErrors={loadErrors} onRetry={retryLoad} navigate={navigate} openAdd={() => { navigate(pathFor('student')); openAdd(); }} /> : <ModulePage current={current} rows={rows} data={data} query={query} setQuery={setQuery} loading={loading} error={loadErrors[active] || loadErrors.__global} onRetry={retryLoad} operationPending={operationPending} openAdd={openAdd} openEdit={openEdit} remove={remove} exportCSV={exportCSV} />}
        </div>
      </section>
    </main>
    {modal && current && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(false); }}><div className="modal" role="dialog" aria-modal="true" aria-labelledby="record-modal-title"><div className="modal-head"><div><h2 id="record-modal-title">{editing ? 'Edit' : 'Add'} {current.label.replace(/s$/, '')}</h2><p>Enter the details below to {editing ? 'update' : 'create'} this record.</p></div><button className="icon-btn" aria-label="Close form" onClick={() => setModal(false)}><X size={19} /></button></div>
      <form onSubmit={save} noValidate><div className="form-grid">{current.fields.map((field) => { const required = field[2] === 'select' ? field[4] === true : field[3] === true; return <label key={field[0]}>{field[1]}{required && <em> *</em>}{field[2] === 'select' ? <select name={field[0]} required={required} value={form[field[0]] ?? ''} onChange={(event) => { setFormError(''); setForm((previous) => ({ ...previous, [field[0]]: event.target.value })); }}><option value="">Select {field[1]}</option>{field[3].map((option) => <option key={option} value={option}>{option}</option>)}</select> : <input name={field[0]} type={field[2]} step={field[2] === 'number' ? 'any' : undefined} required={required} min={field[0] === 'age' ? 18 : field[2] === 'number' ? 0 : undefined} disabled={Boolean(editing && field === current.fields[0])} value={form[field[0]] ?? ''} onChange={(event) => { setFormError(''); setForm((previous) => ({ ...previous, [field[0]]: event.target.value })); }} placeholder={`Enter ${field[1].toLowerCase()}`} />}</label>; })}</div>
        {formError && <div className="form-error" role="alert"><AlertCircle size={15} />{formError}</div>}
        <div className="modal-actions"><button type="button" className="secondary" onClick={() => setModal(false)}>Cancel</button><button type="submit" className="primary" disabled={operationPending}>{operationPending ? 'Savingâ€¦' : editing ? 'Save changes' : 'Create record'}</button></div>
      </form></div></div>}
    {utilityModal && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setUtilityModal(''); }}><div className="utility-modal" role="dialog" aria-modal="true" aria-labelledby="utility-title"><div className="modal-head"><div><h2 id="utility-title">{utilityModal === 'settings' ? 'Settings' : 'Notifications'}</h2><p>{utilityModal === 'settings' ? 'Manage your record data.' : 'Youâ€™re all caught up.'}</p></div><button className="icon-btn" aria-label="Close dialog" onClick={() => setUtilityModal('')}><X size={19} /></button></div><div className="utility-content">{utilityModal === 'settings' ? <><div className="setting-row"><div><b>Data source</b><small>{SEED_DATA_ENABLED ? 'Demo records saved in this browser.' : 'Records are loaded from the configured backend API.'}</small></div><div className="setting-actions"><span className="setting-badge">{SEED_DATA_ENABLED ? 'Demo data' : 'Backend API'}</span><button className="secondary" onClick={() => { try { setDataSource(!SEED_DATA_ENABLED); } catch (error) { setOperationError(error.message); } }}>{SEED_DATA_ENABLED ? 'Use backend API' : 'Use demo data'}</button></div></div><div className="setting-row"><div><b>Export a backup</b><small>Download the currently loaded records as a JSON file.</small></div><button className="secondary" onClick={exportBackup}><Download size={15} /> Download</button></div></> : <div className="notification-empty"><Bell size={22} /><b>No new notifications</b><span>Updates about your campus will appear here.</span></div>}</div></div></div>}
  </div>;
}

function CampusTourLanding({ onExplore, onLogin, onNavigate, data, loading, loadErrors }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [statValues, setStatValues] = useState([0, 0, 0, 0]);
  const attendanceEntries = data.attendance.filter((record) => ['present', 'absent', 'late'].includes(String(record.status || '').toLowerCase()));
  const attendancePercent = attendanceEntries.length
    ? Math.round((attendanceEntries.filter((record) => String(record.status).toLowerCase() === 'present').length / attendanceEntries.length) * 100)
    : null;
  const liveTargets = [data.student.length, data.course.length, data.faculty.length, attendancePercent || 0];
  const departmentCounts = data.department.map((department) => ({
    ...department,
    count: data.student.filter((student) => String(student.dept_id) === String(department.dept_id)).length,
  }));
  const maxDepartmentCount = Math.max(1, ...departmentCounts.map((department) => department.count));
  const previewStudents = data.student.slice(-3).reverse();
  const previewAttendance = data.attendance.slice(-3).reverse();
  const attendanceTrend = useMemo(() => getAttendanceTrend(data), [data]);
  useEffect(() => {
    const sections = document.querySelectorAll('.ct-landing .ct-reveal');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      sections.forEach((section) => section.classList.add('is-visible'));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (loading) return undefined;
    const statsSection = document.getElementById('ct-stats');
    if (!statsSection) return undefined;
    let frame = 0;
    let started = false;
    const animate = () => {
      if (started) return;
      started = true;
      const start = performance.now();
      const duration = 1300;
      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setStatValues(liveTargets.map((target) => Math.round(target * eased)));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      setStatValues(liveTargets);
      return undefined;
    }
    const counterObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        animate();
        counterObserver.disconnect();
      }
    }, { threshold: 0.35 });
    counterObserver.observe(statsSection);
    return () => { counterObserver.disconnect(); cancelAnimationFrame(frame); };
  }, [loading, liveTargets[0], liveTargets[1], liveTargets[2], liveTargets[3]]);
  useEffect(() => {
    if (!demoOpen) return undefined;
    const closeOnEscape = (event) => { if (event.key === 'Escape') setDemoOpen(false); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [demoOpen]);
  const features = [
    { icon: GraduationCap, title: 'Student Management', text: 'Keep student profiles, enrollment details, and records organized.', route: '/students' },
    { icon: Users, title: 'Faculty Management', text: 'Manage faculty information and connect staff with departments.', route: '/faculty' },
    { icon: CalendarCheck, title: 'Attendance Tracking', text: 'Review attendance records and understand participation.', route: '/attendance' },
    { icon: BookOpen, title: 'Course Management', text: 'Bring courses, subjects, and academic programs together.', route: '/courses' },
    { icon: Library, title: 'Digital Library', text: 'Keep library collections and borrowing records organized.', route: '/library' },
    { icon: ClipboardCheck, title: 'Assignments & Results', text: 'Follow assignment deadlines, submissions, and student outcomes.', route: '/assignments' },
  ];
  const stats = [
    { label: 'Students', value: statValues[0], suffix: '', icon: GraduationCap, errorKey: 'student' },
    { label: 'Programs', value: statValues[1], suffix: '', icon: BookOpen, errorKey: 'course' },
    { label: 'Faculty', value: statValues[2], suffix: '', icon: Users, errorKey: 'faculty' },
    { label: 'Attendance rate', value: statValues[3], suffix: '%', icon: CalendarCheck, errorKey: 'attendance' },
  ];
  const statsHaveErrors = stats.some((stat) => Boolean(loadErrors[stat.errorKey]));
  return <main className="landing-shell ct-landing">
    <header className="landing-nav ct-nav"><a className="landing-brand ct-brand" href="#home" aria-label="CampusFlow home"><span className="landing-brand-mark"><CampusFlowLogo size={23} /></span><span>Campus<b>Flow</b><small>COLLEGE MANAGEMENT</small></span></a><nav className={`landing-links ct-nav-links ${menuOpen ? 'open' : ''}`} aria-label="Main navigation"><a href="#home" onClick={() => setMenuOpen(false)}>Home</a><a href="#features" onClick={() => setMenuOpen(false)}>Features</a><a href="#academics" onClick={() => setMenuOpen(false)}>Academics</a><a href="#community" onClick={() => setMenuOpen(false)}>Campus life</a><a href="#about" onClick={() => setMenuOpen(false)}>About</a><a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a></nav><div className="landing-auth"><button className="landing-login" onClick={onLogin}>Login</button><button className="ct-register" onClick={onLogin}>Get Started <ArrowUpRight size={14} /></button><button className="ct-menu-toggle" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}><Menu size={19} /></button></div></header>
    <section className="landing-hero ct-hero" id="home"><LiquidEther className="ct-liquid-background" colors={['#5369F4', '#39C7D0', '#B778EC']} intensity={1.15} mouseForce={15} cursorSize={90} persistence={0.84} resolution={0.42} autoDemo autoSpeed={0.24} autoIntensity={1.3} clickBurst={false} maxDevicePixelRatio={1.5} /><div className="ct-hero-copy"><div className="landing-eyebrow"><span /> ONE CONNECTED CAMPUS</div><h1>Smarter Campus Management.<br /><em>Better Learning Experiences.</em></h1><p className="landing-lede">CampusFlow brings students, faculty, academics, and campus operations into one connected workspace, making college management simpler, faster, and smarter.</p><div className="landing-hero-actions"><button className="landing-primary" onClick={onExplore}>Explore Platform <ArrowUpRight size={17} /></button><button className="landing-secondary" onClick={() => setDemoOpen(true)}>Watch Demo <ArrowUpRight size={16} /></button></div><div className="ct-trusted"><span>One connected platform for the work behind great learning.</span><div className="ct-trusted-items"><i><GraduationCap size={15} /> Students</i><i><Users size={15} /> Faculty</i><i><CalendarCheck size={15} /> Attendance</i><i><BookOpen size={15} /> Courses</i><i><Library size={15} /> Library</i><i><FileText size={15} /> Assignments</i></div></div></div><div className="ct-photo-wrap"><img className="ct-hero-photo" src="/images/campus-hero.jpg" alt="Students walking across an illuminated modern university campus at twilight" fetchPriority="high" /><div className="ct-photo-overlay" /><div className="ct-floating-card ct-floating-manage"><span><CheckCircle2 size={17} /></span><div><b>Manage easily</b><small>Everyday work, organized</small></div></div><div className="ct-floating-card ct-floating-progress"><span><TrendingUp size={17} /></span><div><b>Track progress</b><small>Clear, connected records</small></div></div><div className="ct-floating-card ct-floating-time"><span><Clock3 size={17} /></span><div><b>Save time</b><small>Less admin, more learning</small></div></div><div className="ct-image-caption"><span><Activity size={16} /></span><div><b>Campus life, connected</b><small>One clear view for everyday operations</small></div><i className="ct-live-dot" aria-hidden="true" /></div></div></section>
        <section className="ct-stats ct-reveal" id="ct-stats" aria-labelledby="ct-stats-title">
      <div className="ct-stats-intro"><div className="section-kicker">CAMPUS AT A GLANCE</div><h2 id="ct-stats-title">A clearer view of your institution.</h2><p>{loading ? 'Loading current campus records...' : statsHaveErrors ? 'Some figures are unavailable while records finish syncing.' : 'Live totals calculated from your campus records.'}</p></div>
      <div className="ct-stats-grid">{stats.map((stat) => { const unavailable = loading || Boolean(loadErrors[stat.errorKey]) || (stat.errorKey === 'attendance' && attendancePercent === null); return <article className={`ct-stat ${unavailable ? 'is-unavailable' : ''}`} key={stat.label}><span className="ct-stat-icon"><stat.icon size={18} /></span><b>{unavailable ? '\u2014' : `${stat.value.toLocaleString()}${stat.suffix}`}</b><small>{stat.label}</small></article>; })}</div>
      <p className="ct-stats-note">{statsHaveErrors ? 'Figures refresh when the unavailable collection reconnects.' : 'A live snapshot of the records in your connected workspace.'}</p>
    </section>
    <section className="landing-features ct-features ct-reveal" id="features"><div className="landing-section-intro"><div className="section-kicker">THE CAMPUSFLOW PLATFORM</div><MaskedHeading text="Everything Your Campus Needs, In One Place." tag="h2" mediaType="image" src="/campus-heading-fill.svg" fillScale={1.25} parallax={22} drift={14} hoverZoom={0.06} brightness={1.25} saturation={1.15} reveal="rise" trigger="view" align="center" weight={700} tracking={-0.035} lineHeight={1.08} textScale={0.064} className="ct-features-masked-heading" /><p>Connected tools for the people, programs, and everyday work that keep a campus moving.</p></div><div className="landing-feature-grid">{features.map((feature, index) => <button type="button" className="landing-feature ct-feature" key={feature.title} style={{ '--card-index': index }} onClick={() => onNavigate(feature.route)}><span className={`landing-feature-icon ct-feature-icon ct-icon-${index % 4}`}><feature.icon size={20} /></span><h3>{feature.title}</h3><p>{feature.text}</p><span className="landing-feature-link">Explore <ArrowUpRight size={14} /></span></button>)}</div></section>
    <section className="ct-academics ct-reveal" id="academics" aria-labelledby="ct-academics-title">
      <div className="ct-academics-heading"><div><div className="section-kicker">ACADEMICS, CONNECTED</div><h2 id="ct-academics-title">The people and programs behind campus life.</h2><p>Explore departments and programs from the same records used by your workspace.</p></div><span className="ct-live-badge"><i /> LIVE RECORDS</span></div>
      <div className="ct-academic-grid">
        <article className="ct-academic-panel"><header><div><span>01 / DEPARTMENTS</span><h3>Find your academic home</h3></div><button onClick={() => onNavigate('/departments')}>All departments <ArrowUpRight size={14} /></button></header>
          {loading ? <p className="ct-academic-state">Loading departments...</p> : loadErrors.department ? <p className="ct-academic-state">Departments are temporarily unavailable.</p> : departmentCounts.length ? <div className="ct-department-list">{departmentCounts.slice(0, 5).map((department, index) => <button className="ct-department-row" key={department.dept_id} onClick={() => onNavigate('/departments')}><i className={`ct-dept-mark mark-${index % 4}`}><DepartmentCrest index={index} size={17} /></i><span><b>{department.dept_name}</b><small>{department.count} student{department.count === 1 ? '' : 's'}</small></span><ArrowUpRight size={15} /></button>)}</div> : <p className="ct-academic-state">Add departments to see them here.</p>}
        </article>
        <article className="ct-academic-panel ct-program-panel"><header><div><span>02 / PROGRAMS</span><h3>Learning paths, in view</h3></div><button onClick={() => onNavigate('/courses')}>All programs <ArrowUpRight size={14} /></button></header>
          {loading ? <p className="ct-academic-state">Loading courses...</p> : loadErrors.course ? <p className="ct-academic-state">Programs are temporarily unavailable.</p> : data.course.length ? <div className="ct-program-list">{data.course.slice(0, 4).map((course, index) => <button className="ct-program-row" key={course.course_id ?? index} onClick={() => onNavigate('/courses')}><i className={`ct-program-mark program-${index % 4}`}><BookOpen size={16} /></i><span><b>{course.course_Name || course.course_name || course.COURSE_CODE || 'Academic program'}</b><small>{course.COURSE_CODE || course.INSTRUCTOR_NAME || 'Course record'}</small></span><ArrowUpRight size={15} /></button>)}</div> : <p className="ct-academic-state">Add courses to see programs here.</p>}
        </article>
      </div>
    </section>
    <section className="ct-community ct-reveal" id="community" aria-labelledby="ct-community-title"><div className="ct-community-intro"><span className="section-kicker">BEYOND THE CLASSROOM</span><h2 id="ct-community-title">A campus is made by the moments between classes.</h2><p>Societies, shared projects, and campus events make room for students to learn from one another and find their people.</p><span className="ct-community-hint">Scroll the card stack to explore</span></div><div className="ct-community-stack"><ScrollStack itemDistance={72} itemStackDistance={18} stackPosition="12%" itemScale={0.04} baseScale={0.86} dimAmount={0.14} tiltAmount={2} rotationAmount={1.2} holdDistance={120} snap><ScrollStackItem itemClassName="ct-stack-card ct-stack-card-1"><div className="ct-stack-head"><span>01 / COMMUNITY</span><i><Users size={18} /></i></div><div className="ct-stack-body"><div><h3>Find your people</h3><p>Interest groups and student societies turn shared curiosity into community across every department.</p></div><img className="ct-stack-thumb" src="/images/campus-clubs.jpg" alt="Students collaborating in a campus maker lounge" loading="lazy" /></div><div className="ct-stack-meta"><span>{loading ? 'Syncing' : `${data.student.length} students`}</span><button type="button" onClick={() => onNavigate('/students')}>View students <ArrowUpRight size={13} /></button></div></ScrollStackItem><ScrollStackItem itemClassName="ct-stack-card ct-stack-card-2"><div className="ct-stack-head"><span>02 / COLLABORATION</span><i><Sparkles size={18} /></i></div><div className="ct-stack-body"><div><h3>Make something together</h3><p>Projects, workshops, and peer learning carry classroom ideas further with faculty mentorship.</p></div><img className="ct-stack-thumb" src="/images/campus-collab.jpg" alt="Students and faculty mentor around an interactive project table" loading="lazy" /></div><div className="ct-stack-meta"><span>{loading ? 'Syncing' : `${data.faculty.length} faculty`}</span><button type="button" onClick={() => onNavigate('/faculty')}>View faculty <ArrowUpRight size={13} /></button></div></ScrollStackItem><ScrollStackItem itemClassName="ct-stack-card ct-stack-card-3"><div className="ct-stack-head"><span>03 / TRADITIONS</span><i><CalendarDays size={18} /></i></div><div className="ct-stack-body"><div><h3>Take part in campus life</h3><p>Events, attendance milestones, and academic traditions keep each campus community connected.</p></div><img className="ct-stack-thumb" src="/images/campus-traditions.jpg" alt="Illuminated campus courtyard and library at dusk" loading="lazy" /></div><div className="ct-stack-meta"><span>{loading ? 'Syncing' : `${data.course.length} courses`}</span><button type="button" onClick={() => onNavigate('/courses')}>View courses <ArrowUpRight size={13} /></button></div></ScrollStackItem><ScrollStackItem itemClassName="ct-stack-card ct-stack-card-4"><div className="ct-stack-head"><span>04 / CONNECTED WORKSPACE</span><i><CampusFlowLogo size={18} /></i></div><div className="ct-stack-body"><div><h3>Everything in one place</h3><p>Move seamlessly from campus highlights into the CampusFlow workspace to manage every record.</p></div><img className="ct-stack-thumb" src="/images/campus-workspace.jpg" alt="Digital campus emblem with analytics cards" loading="lazy" /></div><div className="ct-stack-meta"><span>{loading ? 'Syncing' : `${data.department.length} departments`}</span><button type="button" onClick={() => onNavigate('/dashboard')}>Open dashboard <ArrowUpRight size={13} /></button></div></ScrollStackItem></ScrollStack></div></section>
    <section className="ct-spaces ct-reveal" id="campus-spaces" aria-labelledby="ct-spaces-title">
      <div className="ct-spaces-heading">
        <div>
          <div className="section-kicker">LIFE ACROSS CAMPUS</div>
          <h2 id="ct-spaces-title">Spaces built for study, sport, and community.</h2>
          <p>Explore our college grounds, sports facilities, main auditorium, and student commons.</p>
        </div>
        <span className="ct-live-badge"><i /> 5 CAMPUS ZONES</span>
      </div>
      <div className="ct-spaces-grid">
        {[
          { title: 'Main College Quad', tag: 'COLLEGE CAMPUS', subtitle: 'Central glass library, academic blocks, and evening courtyard.', image: '/images/campus-traditions.jpg', featured: true },
          { title: 'Athletics & Sports Ground', tag: 'SPORTS GROUND', subtitle: '400m floodlit running track and multi-sport open arena.', image: '/images/campus-sports-ground.svg' },
          { title: 'Football Turf', tag: 'FOOTBALL', subtitle: 'Championship turf pitch lit for inter-college tournaments.', image: '/images/campus-football.svg' },
          { title: 'Grand Auditorium', tag: 'AUDITORIUM', subtitle: 'Tiered acoustic hall for convocations, seminars, and cultural fests.', image: '/images/campus-auditorium.svg' },
          { title: 'Campus Canteen', tag: 'CANTEEN', subtitle: 'Warm student café, dining commons, and project hangout.', image: '/images/campus-canteen.svg' },
        ].map((space) => (
          <article className={`ct-space-card ${space.featured ? 'is-featured' : ''}`} key={space.title}>
            <img src={space.image} alt={space.title} loading="lazy" />
            <div className="ct-space-scrim" />
            <div className="ct-space-caption">
              <span>{space.tag}</span>
              <h3>{space.title}</h3>
              <p>{space.subtitle}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
        <section className="ct-dashboard-preview ct-reveal" aria-labelledby="ct-preview-title"><div className="ct-preview-heading"><div><div className="section-kicker">A CLEARER CAMPUS PICTURE</div><h2 id="ct-preview-title">Your campus, at a glance.</h2><p>The same live records power this preview and your admin workspace.</p></div><span className="ct-preview-badge"><span /> {loading ? 'SYNCING RECORDS' : 'LIVE CAMPUS DATA'}</span></div>
      <div className="ct-preview-frame"><aside className="ct-preview-sidebar"><span className="ct-preview-logo"><CampusFlowLogo size={19} /></span><span className="active"><LayoutDashboard size={16} /></span><span><Users size={16} /></span><span><BookOpen size={16} /></span><span><CalendarCheck size={16} /></span><span><Library size={16} /></span></aside><div className="ct-preview-main"><header className="ct-preview-top"><div><small>WORKSPACE OVERVIEW</small><b>Your campus, in sync.</b></div><span className="ct-preview-avatar">CF</span></header>
        <div className="ct-preview-kpis">{stats.map((stat) => { const unavailable = loading || Boolean(loadErrors[stat.errorKey]) || (stat.errorKey === 'attendance' && attendancePercent === null); return <article key={stat.label}><small>{stat.label}</small><b>{unavailable ? '\u2014' : `${stat.value.toLocaleString()}${stat.suffix}`}</b><i><Activity size={12} /> {unavailable ? 'Awaiting records' : 'Current records'}</i></article>; })}</div>
        <div className="ct-preview-grid"><article className="ct-preview-chart"><div className="ct-preview-card-heading"><div><b>Students by department</b><small>Current student records</small></div><button onClick={() => onNavigate('/departments')}>View <ArrowUpRight size={12} /></button></div><div className="ct-preview-chart-area"><div className="ct-preview-ylabels"><span>100%</span><span>75%</span><span>50%</span><span>25%</span></div><div className="ct-preview-bars" aria-label="Students grouped by department">{departmentCounts.slice(0, 6).map((department, index) => <i key={department.dept_id} title={`${department.dept_name}: ${department.count} students`} style={{ height: `${Math.max(4, (department.count / maxDepartmentCount) * 100)}%` }} className={`bar-${index % 4}`} />)}</div></div><div className="ct-preview-months">{departmentCounts.slice(0, 6).map((department) => <span key={department.dept_id} title={department.dept_name}>{department.dept_name.split(' ').map((part) => part[0]).join('').slice(0, 3)}</span>)}</div></article>
          <article className="ct-preview-activity"><div className="ct-preview-card-heading"><div><b>Recent attendance</b><small>Latest recorded entries</small></div><button onClick={() => onNavigate('/attendance')}>View <ArrowUpRight size={12} /></button></div>{previewAttendance.length ? previewAttendance.map((record, index) => { const student = data.student.find((item) => String(item.student_id) === String(record.student_id)); return <div className="ct-preview-event" key={record.attendance_id ?? index}><span className={`${String(record.status).toLowerCase() === 'present' ? 'blue' : String(record.status).toLowerCase() === 'late' ? 'violet' : 'cyan'}`}><CalendarCheck size={13} /></span><div><b>{student?.name || `Student #${record.student_id}`}</b><small>{record.status || 'Recorded'} {'\u00b7'} {record.attendance_date || 'Date not set'}</small></div><time>{String(record.status || '\u2014').slice(0, 1)}</time></div>; }) : <p className="ct-preview-empty">{loading ? 'Loading attendance...' : 'No attendance records yet.'}</p>}</article></div>
        {!loading && !loadErrors.attendance && attendanceTrend.length >= 2 && (
          <article className="ct-preview-trend">
            <div className="ct-preview-card-heading">
              <div><b>Attendance trend</b><small>Presence rate across recorded dates</small></div>
              <button onClick={() => onNavigate('/attendance')}>View <ArrowUpRight size={12} /></button>
            </div>
            <SimpleGraph
              data={attendanceTrend}
              lineColor="#5ee4f6"
              dotColor="#8fa3ff"
              height={145}
              animationDuration={1.5}
              showGrid
              gridStyle="dashed"
              gridLines="horizontal"
              dotSize={4}
              dotHoverGlow
              curved
              gradientFade
              calculatePercentageDifference
              animateOnScroll
              valueSuffix="%"
              ariaLabel="Campus attendance rate trend"
            />
          </article>
        )}
        <article className="ct-preview-students"><div className="ct-preview-card-heading"><div><b>Recently added students</b><small>From your student records</small></div><button onClick={() => onNavigate('/students')}>View all <ArrowUpRight size={12} /></button></div><div className="ct-preview-student-row ct-preview-student-label"><span>STUDENT</span><span>DEPARTMENT</span><span>STATUS</span></div>{previewStudents.length ? previewStudents.map((student) => { const department = data.department.find((item) => String(item.dept_id) === String(student.dept_id)); const initials = student.name?.split(' ').map((part) => part[0]).join('').slice(0, 2) || 'ST'; return <div className="ct-preview-student-row" key={student.student_id}><span><i className="ct-student-avatar">{initials}</i><b>{student.name || 'Student record'}</b></span><span>{department?.dept_name || 'Unassigned'}</span><em>{student.status || 'Registered'}</em></div>; }) : <p className="ct-preview-empty">{loading ? 'Loading student records...' : 'No student records yet.'}</p>}</article>
        <p className="ct-preview-disclaimer">{loadErrors.student || loadErrors.department ? 'Some collections could not be reached. Use the workspace retry action to refresh.' : 'This preview reflects the records currently stored for your campus.'}</p></div></div></section>
    <section className="landing-about ct-about ct-reveal" id="about"><div className="landing-about-icon"><CampusCrestSeal size={26} /></div><div><div className="section-kicker">ABOUT CAMPUSFLOW</div><h2>College administration, brought into one platform.</h2><p>CampusFlow connects student and faculty records, attendance, courses, and other academic operations through a connected workspace. Records remain connected to your configured data source.</p></div><button className="landing-secondary" onClick={onExplore}>Explore the workspace <ArrowUpRight size={15} /></button></section>
    <section className="ct-why ct-reveal" aria-labelledby="why-title"><div className="ct-why-copy"><div className="section-kicker">WHY CAMPUSFLOW</div><h2 id="why-title">A calmer way to run the day-to-day.</h2><p>Clear records and connected workflows help campus teams spend less time switching between tasks.</p></div><div className="ct-benefits"><article><span><Search size={18} /></span><b>Find the full picture</b><p>Keep records organized across the modules your team already uses.</p></article><article><span><Activity size={18} /></span><b>See what needs attention</b><p>Use current records and academic dates to guide the next step.</p></article><article><span><CircleHelp size={18} /></span><b>Keep work connected</b><p>Use one workspace for student, faculty, and academic operations.</p></article></div></section><section className="ct-final-cta ct-reveal"><div className="ct-final-cta-copy"><span className="section-kicker">READY WHEN YOU ARE</span><h2>Bring your campus work into focus.</h2><p>Explore the CampusFlow workspace built around your institution's records.</p></div><button className="landing-primary" onClick={onExplore}>Get Started <ArrowUpRight size={16} /></button></section><section className="landing-contact ct-contact ct-reveal" id="contact"><div><div className="section-kicker">CONTACT</div><h2>Let’s make campus operations simpler.</h2><p>For access or institution-specific questions, contact your college administrator. Official contact details have not been configured for this installation.</p></div></section>
    <footer className="landing-footer ct-footer"><a className="landing-footer-brand ct-footer-brand" href="#home">Campus<span>Flow</span></a><span>College management, connected.</span><nav aria-label="Footer navigation"><a href="#home">Home</a><a href="#features">Features</a><a href="#academics">Academics</a><a href="#community">Campus life</a><a href="#about">About</a><a href="#contact">Contact</a><button onClick={onLogin}>Login</button></nav><small>Contact: institution details to be configured · © {new Date().getFullYear()} CampusFlow</small></footer>
    {demoOpen && <div className="ct-demo-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDemoOpen(false); }}><section className="ct-demo-modal" role="dialog" aria-modal="true" aria-labelledby="ct-demo-title"><header><div><span className="section-kicker">PRODUCT PREVIEW</span><h2 id="ct-demo-title">A clearer view of campus.</h2></div><button aria-label="Close demo preview" onClick={() => setDemoOpen(false)}><X size={19} /></button></header><div className="ct-demo-screen"><aside><span className="ct-demo-logo"><CampusFlowLogo size={18} /></span><i /><i /><i /><i /></aside><div className="ct-demo-content"><div className="ct-demo-greeting"><span><small>WORKSPACE OVERVIEW</small><b>Your campus, in sync.</b></span><span className="ct-demo-chip">LIVE VIEW</span></div><div className="ct-demo-metrics"><span><small>Students</small><b>{loading ? '\u2014' : data.student.length.toLocaleString()}</b></span><span><small>Faculty</small><b>{loading ? '\u2014' : data.faculty.length.toLocaleString()}</b></span><span><small>Courses</small><b>{loading ? '\u2014' : data.course.length.toLocaleString()}</b></span></div><div className="ct-demo-chart"><div><b>Enrollment by department</b><small>Current student records</small></div><div className="ct-demo-bars">{departmentCounts.slice(0, 7).map((department, index) => <i key={department.dept_id} className={`bar-${index % 4}`} title={`${department.dept_name}: ${department.count} students`} style={{ height: `${Math.max(4, (department.count / maxDepartmentCount) * 100)}%` }} />)}</div></div></div></div><p className="ct-demo-disclaimer">Preview values come from your connected campus records.</p></section></div>}  </main>;
}

function AdminAccessPage({ mode, onHome, onLogin, onAuthSuccess }) {
  const isLogin = mode === 'login';
  const googleBtnRef = React.useRef(null);
  const [authStatus, setAuthStatus] = useState({ type: '', message: '' });
  const [authBusy, setAuthBusy] = useState(false);
  const googleClientId = (import.meta.env?.VITE_GOOGLE_CLIENT_ID || '').trim();
  const djangoAuthUrl = `${(import.meta.env?.VITE_API_BASE_URL || 'http://localhost:8000/api/v1').replace(/\/+$/, '')}/auth/google/`;

  useEffect(() => {
    if (!isLogin || !googleClientId || !googleBtnRef.current) return undefined;
    let cancelled = false;
    const initGoogle = () => {
      if (cancelled || !window.google?.accounts?.id || !googleBtnRef.current) return false;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response) => {
          if (!response?.credential) {
            setAuthStatus({ type: 'error', message: 'Google sign-in was cancelled or returned no credential.' });
            return;
          }
          setAuthBusy(true);
          setAuthStatus({ type: '', message: '' });
          try {
            const res = await fetch(djangoAuthUrl, {
              method: 'POST',
              credentials: 'include',
              headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
              body: JSON.stringify({ credential: response.credential }),
            });
            const data = await res.json().catch(() => null);
            if (!res.ok || data?.success === false) {
              const fallback = res.status === 409
                ? 'An account with this email already exists and cannot be automatically linked.'
                : 'Google authentication failed.';
              setAuthStatus({ type: 'error', message: data?.message || fallback });
              return;
            }
            if (data?.data?.access) setAccessToken(data.data.access);
            if (typeof onAuthSuccess === 'function' && data?.data?.user) {
              onAuthSuccess(data.data.user);
              return;
            }
            setAuthStatus({
              type: 'success',
              message: `Verified as ${data?.data?.user?.email || 'Google user'}.`,
            });
          } catch {
            setAuthStatus({ type: 'error', message: 'Could not reach the authentication server.' });
          } finally {
            setAuthBusy(false);
          }
        },
        cancel_on_tap_outside: true,
      });
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 300,
        text: 'signin_with',
      });
      return true;
    };
    if (initGoogle()) return () => { cancelled = true; };
    const timer = window.setInterval(() => { if (initGoogle()) window.clearInterval(timer); }, 250);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [isLogin, googleClientId, djangoAuthUrl, onAuthSuccess]);

  return <main className="ct-login-page"><ColorBends className="ct-color-bends ct-login-bends" colors={['#5369F4', '#39C7D0', '#B778EC']} rotation={65} speed={0.18} scale={1.15} frequency={1} warpStrength={1} mouseInfluence={0.9} noise={0.12} parallax={0.45} iterations={1} intensity={1.25} bandWidth={6} transparent /><a className="landing-brand ct-brand" href="/" onClick={(event) => { event.preventDefault(); onHome(); }} aria-label="CampusFlow home"><span className="landing-brand-mark"><CampusFlowLogo size={23} /></span><span>Campus<b>Flow</b><small>COLLEGE MANAGEMENT</small></span></a><section className="ct-login-card"><span className="ct-login-icon"><LayoutDashboard size={22} /></span><div className="section-kicker">{isLogin ? 'ADMINISTRATOR LOGIN' : 'REGISTER'}</div><h1>{isLogin ? 'Welcome to your campus workspace.' : 'CampusFlow accounts are not available yet.'}</h1><p>This project’s frontend is connected to a configurable records API. {isLogin ? 'Sign in securely with Google Identity Services once GOOGLE_CLIENT_ID is configured on both frontend and backend.' : 'Account creation cannot be completed until an authentication service is connected.'}</p>{isLogin && (googleClientId ? <div style={{ margin: '18px 0 8px', display: 'flex', justifyContent: 'center' }}><div ref={googleBtnRef} aria-label="Sign in with Google" /></div> : <div className="ct-login-notice"><AlertCircle size={17} /><span>Set VITE_GOOGLE_CLIENT_ID in .env to enable the official Google Sign-In button.</span></div>)}{authBusy && <p style={{ fontSize: 12, opacity: 0.85, textAlign: 'center' }}>Verifying Google identity…</p>}{authStatus.message && <div className="ct-login-notice" role={authStatus.type === 'error' ? 'alert' : 'status'}><AlertCircle size={17} /><span>{authStatus.message}</span></div>}{!isLogin && <button className="landing-primary" onClick={onLogin}>Go to admin login <ArrowUpRight size={16} /></button>}<button className="ct-back-link" onClick={onHome}>Return to CampusFlow</button></section><small className="ct-login-foot">CampusFlow · Administrator portal</small></main>;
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
    { label: 'Faculty members', value: dashboard.totalFaculty, detail: 'Current faculty records', icon: Users, key: 'faculty', color: 'blue' },
    { label: 'Academic programs', value: dashboard.totalCourses, detail: 'Current course records', icon: BookOpen, key: 'course', color: 'gold' },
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
    <div className="welcome hero-welcome"><LightRays className="dashboard-light-rays" raysOrigin="top-center" raysColor="#86b2ff" raysSpeed={0.8} lightSpread={0.95} rayLength={2.5} glow={0.5} haze={0.25} followMouse mouseInfluence={0.08} clickPulse={false} opacity={0.55} maxDevicePixelRatio={1.5} /><div className="welcome-copy"><div className="eyebrow"><span className="eyebrow-line" /> CAMPUS OVERVIEW <span className="eyebrow-date">{date}</span></div><h1>Good morning, Admin <Sparkles size={19} /></h1><p>A clear view of the people and programs shaping your campus.</p></div><div className="welcome-visual"><img src="/images/campus-workspace.jpg" alt="Connected digital campus illustration" /></div><div className="welcome-actions"><span className="data-mode"><span />{SEED_DATA_ENABLED ? 'Demo workspace' : 'Live connection'}</span><button className="primary" disabled={loading || Boolean(loadErrors.student)} onClick={openAdd}><Plus size={17} /> Add student</button></div></div>
    {hasErrors && <div className="notice error-notice" role="alert"><AlertCircle size={17} />Some records could not be loaded from the {SEED_DATA_ENABLED ? 'demo data store' : 'backend API'}. Retry to refresh the dashboard.<button className="secondary retry-button" onClick={onRetry}>Retry</button></div>}
    <div className="stats-grid">{stats.map((stat) => <button className="stat-card stat-card-button" key={stat.label} disabled={loading || Boolean(loadErrors[stat.key])} onClick={() => navigate(pathFor(stat.key))}><div className="stat-topline"><span className={`stat-icon ${stat.color}`}><stat.icon size={19} /></span><span className="stat-open"><ArrowUpRight size={15} /></span></div><div className="stat-value">{loading || loadErrors[stat.key] ? '—' : typeof stat.value === 'number' ? stat.value.toLocaleString() : stat.value}</div><div className="stat-label">{stat.label}</div><div className="stat-note">{stat.detail}</div></button>)}</div>
    <div className="dashboard-grid dashboard-primary-grid" id="analytics-section">
      <section className="panel analytics-panel"><div className="panel-head"><div><div className="section-kicker">STUDENT BODY</div><h2>Enrollment by department</h2><p>Current student records grouped by their department.</p></div><button className="subtle-link" disabled={loading || Boolean(loadErrors.student)} onClick={() => navigate(pathFor('student'))}>View students <ArrowUpRight size={14} /></button></div>
        {loading ? <LoadingState label="Loading enrollment data..." /> : loadErrors.student || loadErrors.department ? <ErrorState message={loadErrors.student || loadErrors.department} onRetry={onRetry} /> : data.student.length === 0 ? <div className="chart-empty"><div className="chart-empty-mark"><GraduationCap size={20} /></div><b>No enrollment data yet</b><span>Student counts by department will appear here as records are added.</span></div> : <div className="enrollment-chart">{departmentCounts.map((item, index) => <div className="chart-row" key={`${item.label}-${index}`}><div className="chart-label"><span title={item.label}>{item.label}</span><b>{item.count}</b></div><div className="chart-track"><div className={`chart-bar bar-${index % 4}`} style={{ width: `${Math.max(3, (item.count / maxCount) * 100)}%` }} /></div></div>)}<div className="chart-foot"><span><i /> {data.student.length.toLocaleString()} students represented</span><span>Based on current records</span></div></div>}
      </section>
      <section className="panel attendance-panel"><div className="panel-head"><div><div className="section-kicker">ATTENDANCE OVERVIEW</div><h2>Recorded attendance</h2><p>Distribution from available attendance entries.</p></div><button className="subtle-link" disabled={loading || Boolean(loadErrors.attendance)} onClick={() => navigate(pathFor('attendance'))}>View attendance <ArrowUpRight size={14} /></button></div>
        {loading ? <LoadingState label="Loading attendance records..." /> : loadErrors.attendance ? <ErrorState message={loadErrors.attendance} onRetry={onRetry} /> : !attendanceEntries.length ? <div className="chart-empty"><div className="chart-empty-mark"><CalendarCheck size={20} /></div><b>No attendance records yet</b><span>Attendance overview will be calculated after records are added.</span><button className="secondary" onClick={() => navigate(pathFor('attendance'))}>Open attendance</button></div> : <div className="attendance-chart"><div className="attendance-rate"><b>{attendanceRate}%</b><span>Present records</span></div>{[['Present', presentEntries, 'present'], ['Absent', attendanceEntries.filter((record) => String(record.status).toLowerCase() === 'absent').length, 'absent'], ['Late', attendanceEntries.filter((record) => String(record.status).toLowerCase() === 'late').length, 'late']].map(([label, count, tone]) => <div className="attendance-row" key={label}><div><span><i className={`attendance-dot ${tone}`} />{label}</span><b>{count}</b></div><div className="chart-track"><div className={`attendance-bar ${tone}`} style={{ width: `${Math.max(count ? 3 : 0, (count / attendanceEntries.length) * 100)}%` }} /></div></div>)}<small>{attendanceEntries.length} attendance entries available</small>{dashboard.attendanceTrend.length >= 2 && <div className="attendance-trend-wrap"><div className="attendance-trend-head">Attendance rate trend</div><SimpleGraph data={dashboard.attendanceTrend} lineColor="#4dd7bd" dotColor="#8ca5ff" height={135} animationDuration={1.3} showGrid gridStyle="dashed" gridLines="horizontal" dotSize={3.5} dotHoverGlow curved gradientFade calculatePercentageDifference animateOnScroll valueSuffix="%" ariaLabel="Attendance rate trend over recorded dates" /></div>}</div>}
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
const DEPARTMENT_FALLBACK_PHOTOS = [
  '/images/dept-cs.jpg',
  '/images/campus-workspace.jpg',
  '/images/campus-traditions.jpg',
  '/images/campus-clubs.jpg',
  '/images/campus-collab.jpg',
];

function departmentPhotoFor(name = '', index = 0) {
  const lower = String(name).toLowerCase();
  if (/computer|software|ai|data|cs\b/.test(lower)) return '/images/dept-cs.jpg';
  if (/information|it\b|cloud|cyber|network/.test(lower)) return '/images/campus-workspace.jpg';
  if (/civil|arch|struct/.test(lower)) return '/images/campus-traditions.jpg';
  if (/mech|robot|auto|elec/.test(lower)) return '/images/campus-clubs.jpg';
  if (/bus|mgmt|admin|comm|fin/.test(lower)) return '/images/campus-collab.jpg';
  return DEPARTMENT_FALLBACK_PHOTOS[index % DEPARTMENT_FALLBACK_PHOTOS.length];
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
    {current.key === 'department' && !loading && !error && visibleRows.length > 0 && (
      <section className="dept-photo-grid" aria-label="Department campus gallery">
        {visibleRows.map((department, index) => {
          const liveStudents = data.student.filter((student) => String(student.dept_id) === String(department.dept_id)).length;
          const studentTotal = liveStudents || department.total_students || 0;
          const liveFaculty = data.faculty.filter((member) => String(member.dept_id) === String(department.dept_id)).length;
          const facultyTotal = liveFaculty || department.total_faculty || 0;
          return (
            <article className="dept-photo-card" key={department.dept_id ?? index}>
              <div className="dept-photo-media">
                <img src={departmentPhotoFor(department.dept_name, index)} alt={`${department.dept_name} campus facility`} loading="lazy" />
                <div className="dept-photo-overlay" />
                <span className="dept-photo-badge">DEPT #{department.dept_id}</span>
                <i className={`dept-photo-crest mark-${index % 4}`}><DepartmentCrest index={index} size={15} /></i>
              </div>
              <div className="dept-photo-body">
                <h3>{department.dept_name}</h3>
                <p>{department.hod_name ? `Head: ${department.hod_name}` : 'Academic department'}</p>
                <div className="dept-photo-meta">
                  <span>{studentTotal} student{studentTotal === 1 ? '' : 's'} · {facultyTotal} faculty</span>
                  <button type="button" disabled={operationPending} onClick={() => openEdit(department)}>Edit</button>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    )}
    <Footer />
  </>;
}

function LoadingState({ label }) { return <div className="loading-state" role="status"><span className="loading-spinner" />{label}</div>; }
function ErrorState({ message, onRetry }) { return <div className="data-error-state" role="alert"><AlertCircle size={20} /><b>Records could not be loaded</b><span>{message}</span><button className="secondary" onClick={onRetry}>Try again</button></div>; }
function Footer() { return <div className="footer-note">CampusFlow College Management <span>â€¢</span> {SEED_DATA_ENABLED ? 'Sample data Â· saved in this browser' : 'Live data Â· connected to backend API'}</div>; }

function NotFound({ onHome, onBack }) {
  return <main className="not-found-page"><div className="not-found-card"><div className="not-found-mark"><CampusFlowLogo size={24} /></div><div className="not-found-code">404</div><h1>We couldnâ€™t find that page</h1><p>The page may have moved, or the address may be incorrect. Head back to your workspace to continue.</p><div className="not-found-actions"><button className="secondary" onClick={onBack}><ArrowLeft size={16} /> Go back</button><button className="primary" onClick={onHome}><Home size={16} /> Go to dashboard</button></div><div className="not-found-brand">Campus<span>Tour</span> <i>Â·</i> College Management</div></div></main>;
}

export default App;
