import { collectionUrl, recordUrl } from './endpoints.js';

async function request(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: { Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers },
    });
  } catch (error) {
    throw new Error(`Could not reach the backend API at ${url}. Check that the server is running and allows this site through CORS.`, { cause: error });
  }

  const text = await response.text();
  let body = null;
  if (text) {
    try { body = JSON.parse(text); }
    catch { body = text; }
  }
  if (!response.ok) {
    const detail = body && typeof body === 'object' ? body.message || body.error : body;
    throw new Error(detail || `Backend request failed with status ${response.status}.`);
  }
  if (body && typeof body === 'object' && body.success === false) throw new Error(body.message || 'The backend rejected the request.');
  return body && typeof body === 'object' && Object.hasOwn(body, 'data') ? body.data : body;
}

export async function getCollection(moduleKey) {
  const payload = await request(collectionUrl(moduleKey));
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.records)) return payload.records;
  if (Array.isArray(payload?.items)) return payload.items;
  throw new Error(`The ${moduleKey} API must return a record array or an object containing a records array.`);
}

export function createRecord(moduleKey, record) {
  return request(collectionUrl(moduleKey), { method: 'POST', body: JSON.stringify(record) });
}

export function updateRecord(moduleKey, id, record) {
  return request(recordUrl(moduleKey, id), { method: 'PUT', body: JSON.stringify(record) });
}

export function deleteRecord(moduleKey, id) {
  return request(recordUrl(moduleKey, id), { method: 'DELETE' });
}
