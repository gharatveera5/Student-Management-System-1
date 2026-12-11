import { API_ENDPOINTS } from '../api/endpoints.js';

const DATA_SOURCE_STORAGE_KEY = 'sms_data_source';

// Keep local and deployed demos consistent. The source changes only when a
// user explicitly chooses another option in Settings.
function getSeedMode() {
  try {
    return localStorage.getItem(DATA_SOURCE_STORAGE_KEY) !== 'backend';
  } catch {
    return true;
  }
}

export const SEED_DATA_ENABLED = getSeedMode();

export function setDataSource(useSeedData) {
  try {
    localStorage.setItem(DATA_SOURCE_STORAGE_KEY, useSeedData ? 'demo' : 'backend');
  } catch {
    throw new Error('Your browser could not save this preference. Enable site storage and try again.');
  }
  window.location.reload();
}

const moduleKeys = Object.keys(API_ENDPOINTS);
const emptyRecords = () => Object.fromEntries(moduleKeys.map((key) => [key, []]));
const clone = (value) => JSON.parse(JSON.stringify(value));

function readSeedCollection(moduleKey, seedData) {
  try {
    const stored = localStorage.getItem(`sms_${moduleKey}`);
    if (stored === null) return { records: clone(seedData[moduleKey] || []), error: '' };
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) throw new Error('Saved records are not a list.');
    return { records: parsed, error: '' };
  } catch {
    return { records: clone(seedData[moduleKey] || []), error: 'Saved demo records could not be read. Sample data is shown for this module.' };
  }
}

function saveSeedCollection(moduleKey, records) {
  try {
    localStorage.setItem(`sms_${moduleKey}`, JSON.stringify(records));
  } catch {
    throw new Error('The browser could not save these demo records. Check available storage and try again.');
  }
}

export async function loadAllRecords() {
  if (SEED_DATA_ENABLED) {
    const { seedData } = await import('./seedData.js');
    const data = emptyRecords();
    const errors = {};
    for (const key of moduleKeys) {
      const result = readSeedCollection(key, seedData);
      data[key] = result.records;
      if (result.error) errors[key] = result.error;
    }
    return { data, errors };
  }

  const data = emptyRecords();
  const errors = {};
  const api = await import('../api/client.js');
  const results = await Promise.allSettled(moduleKeys.map((key) => api.getCollection(key)));
  results.forEach((result, index) => {
    const key = moduleKeys[index];
    if (result.status === 'fulfilled') data[key] = result.value;
    else errors[key] = result.reason?.message || `Could not load ${key} records.`;
  });

  // Seed-mode records live in browser storage. Import records missing from SQLite
  // once when moving this browser to the API, so existing demo edits remain visible.
  const migrationKey = 'sms_seed_records_migrated_to_api_v1';
  try {
    if (localStorage.getItem(migrationKey) !== 'true') {
      let migrationComplete = true;
      for (const key of moduleKeys) {
        if (errors[key]) {
          migrationComplete = false;
          continue;
        }
        let savedRecords;
        try {
          savedRecords = JSON.parse(localStorage.getItem(`sms_${key}`) || 'null');
        } catch {
          continue;
        }
        if (!Array.isArray(savedRecords)) continue;

        const idField = API_ENDPOINTS[key].idField;
        const knownIds = new Set((data[key] || []).map((record) => String(record[idField])));
        for (const record of savedRecords) {
          const id = record?.[idField];
          if (id === undefined || id === null || knownIds.has(String(id))) continue;
          try {
            await api.createRecord(key, record);
            data[key].push(record);
            knownIds.add(String(id));
          } catch (error) {
            // Another open tab may have imported the same record first.
            try {
              const latest = await api.getCollection(key);
              if (latest.some((item) => String(item[idField]) === String(id))) {
                data[key] = latest;
                knownIds.add(String(id));
                continue;
              }
            } catch {
              // Keep the original error below if the collection cannot be checked.
            }
            migrationComplete = false;
            errors[key] = `A saved browser record could not be copied to the database: ${error.message}`;
          }
        }
      }
      if (migrationComplete) localStorage.setItem(migrationKey, 'true');
    }
  } catch {
    // Storage may be disabled; backend records are still usable in that case.
  }
  return { data, errors };
}

async function seedMutation(moduleKey, update) {
  const { seedData } = await import('./seedData.js');
  const { records } = readSeedCollection(moduleKey, seedData);
  const next = update(records);
  saveSeedCollection(moduleKey, next);
  return next;
}

function unwrapRecord(result, fallback) {
  if (result && typeof result === 'object' && !Array.isArray(result)) {
    if (result.record && typeof result.record === 'object') return result.record;
    if (result.data && typeof result.data === 'object') return result.data;
    if (result.success !== undefined || result.message !== undefined) return fallback;
    return result;
  }
  return fallback;
}

export async function addRecord(moduleKey, record) {
  if (SEED_DATA_ENABLED) {
    await seedMutation(moduleKey, (records) => [...records, record]);
    return record;
  }
  const api = await import('../api/client.js');
  const response = await api.createRecord(moduleKey, record);
  return unwrapRecord(response, record);
}

export async function editRecord(moduleKey, id, record) {
  const idField = API_ENDPOINTS[moduleKey].idField;
  if (SEED_DATA_ENABLED) {
    await seedMutation(moduleKey, (records) => records.map((item) => String(item[idField]) === String(id) ? record : item));
    return record;
  }
  const api = await import('../api/client.js');
  const response = await api.updateRecord(moduleKey, id, record);
  return unwrapRecord(response, record);
}

export async function removeRecord(moduleKey, id) {
  const idField = API_ENDPOINTS[moduleKey].idField;
  if (SEED_DATA_ENABLED) {
    await seedMutation(moduleKey, (records) => records.filter((item) => String(item[idField]) !== String(id)));
    return;
  }
  const api = await import('../api/client.js');
  await api.deleteRecord(moduleKey, id);
}
