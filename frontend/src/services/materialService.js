import { apiRequest } from './apiClient';

export function fetchMaterials() {
  return apiRequest('/materials', { method: 'GET' });
}

export function createMaterial(payload) {
  return apiRequest('/materials', { method: 'POST', body: payload });
}

export function fetchMaterialPrices(materialId) {
  const qs = materialId ? `?material_id=${materialId}` : '';
  return apiRequest(`/material-prices${qs}`, { method: 'GET' });
}

export function recordMaterialPrice(payload) {
  return apiRequest('/material-prices', { method: 'POST', body: payload });
}
