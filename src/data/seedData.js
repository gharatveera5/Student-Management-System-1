import { demoCollections } from '../../backend/seedData.js';
import { API_ENDPOINTS } from '../api/endpoints.js';

// Use the backend's canonical demo fixture in browser demo mode too, so local
// and deployed builds start with the same records and dashboard statistics.
export const seedData = Object.freeze(Object.fromEntries(
  Object.keys(API_ENDPOINTS).map((moduleKey) => [
    moduleKey,
    Object.freeze([...(demoCollections[moduleKey] || [])]),
  ]),
));
