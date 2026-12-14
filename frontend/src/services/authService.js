import { apiRequest } from './apiClient';

export function registerUser({ full_name, email, phone, password }) {
  return apiRequest('/register', {
    method: 'POST',
    auth: false,
    body: { full_name, email, phone, password },
  });
}

export function loginUser({ email, password }) {
  return apiRequest('/login', {
    method: 'POST',
    auth: false,
    body: { email, password },
  });
}

export function logoutUser() {
  return apiRequest('/logout', {
    method: 'POST',
    auth: true,
  });
}

export function requestPasswordReset({ email }) {
  return apiRequest('/forgot-password', {
    method: 'POST',
    auth: false,
    body: { email },
  });
}

export function fetchDashboardSummary() {
  return apiRequest('/dashboard', {
    method: 'GET',
    auth: true,
  });
}
