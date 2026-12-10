import { API_ENDPOINTS } from '../api/endpoints.js';
import * as api from '../api/client.js';

export const SEED_DATA_ENABLED = import.meta.env.VITE_USE_SEED_DATA === 'true';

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
  const results = await Promise.allSettled(moduleKeys.map((key) => api.getCollection(key)));
  results.forEach((result, index) => {
    const key = moduleKeys[index];
    if (result.status === 'fulfilled') data[key] = result.value;
    else errors[key] = result.reason?.message || `Could not load ${key} records.`;
  });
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
  const response = await api.createRecord(moduleKey, record);
  return unwrapRecord(response, record);
}

export async function editRecord(moduleKey, id, record) {
  const idField = API_ENDPOINTS[moduleKey].idField;
  if (SEED_DATA_ENABLED) {
    await seedMutation(moduleKey, (records) => records.map((item) => String(item[idField]) === String(id) ? record : item));
    return record;
  }
  const response = await api.updateRecord(moduleKey, id, record);
  return unwrapRecord(response, record);
}

export async function removeRecord(moduleKey, id) {
  const idField = API_ENDPOINTS[moduleKey].idField;
  if (SEED_DATA_ENABLED) {
    await seedMutation(moduleKey, (records) => records.filter((item) => String(item[idField]) !== String(id)));
    return;
  }
  await api.deleteRecord(moduleKey, id);
}
