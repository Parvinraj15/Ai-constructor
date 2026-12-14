import { apiRequest } from './apiClient';

export function fetchModelMetrics() {
  return apiRequest('/ml/metrics', { method: 'GET', auth: false });
}

export function predictConstructionCost(payload) {
  return apiRequest('/cost/predict', { method: 'POST', body: payload });
}

export function predictDelayRisk(payload) {
  return apiRequest('/delay/predict', { method: 'POST', body: payload });
}
