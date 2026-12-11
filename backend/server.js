import cors from 'cors';
import express from 'express';
import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { demoCollections } from './seedData.js';

const here = dirname(fileURLToPath(import.meta.url));
const databaseFile = resolve(process.env.DATABASE_FILE || resolve(here, 'data/campusflow.sqlite'));
mkdirSync(dirname(databaseFile), { recursive: true });

const db = new Database(databaseFile);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.exec(`
  CREATE TABLE IF NOT EXISTS demo_records (
    module TEXT NOT NULL,
    record_id TEXT NOT NULL,
    payload TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (module, record_id)
  );
  CREATE TABLE IF NOT EXISTS demo_meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

const collections = {
  departments: { module: 'department', idField: 'dept_id' },
  students: { module: 'student', idField: 'student_id' },
  faculty: { module: 'faculty', idField: 'faculty_id' },
  courses: { module: 'course', idField: 'course_id' },
  subjects: { module: 'subjects', idField: 'subject_id' },
  classrooms: { module: 'classroom', idField: 'CLASS_ID' },
  enrollments: { module: 'enrollment', idField: 'enrollment_id' },
  fees: { module: 'fees', idField: 'fees_id' },
  examinations: { module: 'examination', idField: 'exam_id' },
  results: { module: 'result', idField: 'result_id' },
  library: { module: 'library', idField: 'issue_id' },
  attendance: { module: 'attendance', idField: 'attendance_id' },
  assignments: { module: 'assignment', idField: 'assignment_id' },
  hostels: { module: 'hostel', idField: 'hostel_id' },
};

const insertRecord = db.prepare('INSERT OR IGNORE INTO demo_records (module, record_id, payload) VALUES (?, ?, ?)');
const seedTransaction = db.transaction(() => {
  if (db.prepare('SELECT 1 FROM demo_meta WHERE key = ?').get('starter-data-v1')) return;
  for (const [module, records] of Object.entries(demoCollections)) {
    const route = Object.values(collections).find((entry) => entry.module === module);
    for (const record of records) insertRecord.run(module, String(record[route.idField]), JSON.stringify(record));
  }
  db.prepare('INSERT INTO demo_meta (key, value) VALUES (?, ?)').run('starter-data-v1', new Date().toISOString());
});
seedTransaction();

const app = express();
const configuredOrigins = (process.env.FRONTEND_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const localDevOrigin = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

app.use(cors({
  origin(origin, callback) {
    if (!origin || configuredOrigins.includes(origin) || localDevOrigin.test(origin)) return callback(null, true);
    return callback(new Error(`CORS blocked origin: ${origin}. Set FRONTEND_ORIGIN to allow your frontend.`));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Accept', 'Content-Type'],
}));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_request, response) => {
  response.json({ success: true, data: { status: 'ok', database: 'sqlite' } });
});

app.get('/api/:collection', (request, response, next) => {
  const config = collections[request.params.collection];
  if (!config) return next();
  const records = db.prepare('SELECT payload FROM demo_records WHERE module = ? ORDER BY rowid').all(config.module)
    .map((row) => JSON.parse(row.payload));
  return response.json({ success: true, data: records });
});

app.post('/api/:collection', (request, response, next) => {
  const config = collections[request.params.collection];
  if (!config) return next();
  const record = request.body;
  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    return response.status(400).json({ success: false, message: 'Request body must be a JSON record.' });
  }
  const id = record[config.idField];
  if (id === undefined || id === null || String(id).trim() === '') {
    return response.status(400).json({ success: false, message: `${config.idField} is required.` });
  }
  try {
    db.prepare('INSERT INTO demo_records (module, record_id, payload) VALUES (?, ?, ?)')
      .run(config.module, String(id), JSON.stringify(record));
    return response.status(201).json({ success: true, data: record });
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_PRIMARYKEY' || error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return response.status(409).json({ success: false, message: `A ${config.module} record with ${config.idField} ${id} already exists.` });
    }
    return next(error);
  }
});

app.put('/api/:collection/:id', (request, response, next) => {
  const config = collections[request.params.collection];
  if (!config) return next();
  const record = request.body;
  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    return response.status(400).json({ success: false, message: 'Request body must be a JSON record.' });
  }
  const updated = { ...record, [config.idField]: record[config.idField] ?? request.params.id };
  const result = db.prepare('UPDATE demo_records SET payload = ?, updated_at = CURRENT_TIMESTAMP WHERE module = ? AND record_id = ?')
    .run(JSON.stringify(updated), config.module, request.params.id);
  if (!result.changes) return response.status(404).json({ success: false, message: `No ${config.module} record found with ID ${request.params.id}.` });
  return response.json({ success: true, data: updated });
});

app.delete('/api/:collection/:id', (request, response, next) => {
  const config = collections[request.params.collection];
  if (!config) return next();
  const result = db.prepare('DELETE FROM demo_records WHERE module = ? AND record_id = ?').run(config.module, request.params.id);
  if (!result.changes) return response.status(404).json({ success: false, message: `No ${config.module} record found with ID ${request.params.id}.` });
  return response.json({ success: true, data: { id: request.params.id } });
});

app.use((_request, response) => response.status(404).json({ success: false, message: 'API endpoint not found.' }));
app.use((error, _request, response, _next) => {
  const status = error.status || (error.type === 'entity.parse.failed' ? 400 : 500);
  response.status(status).json({ success: false, message: status === 500 ? error.message || 'The demo API encountered an error.' : error.message });
});

const port = Number(process.env.PORT || 5000);
const server = app.listen(port, () => console.log(`CampusFlow demo API listening at http://localhost:${port}/api`));

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
