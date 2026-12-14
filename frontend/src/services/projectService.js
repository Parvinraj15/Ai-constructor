import { apiRequest } from './apiClient';

export function fetchProjects({ search = '', status = '' } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (status.trim()) params.set('status', status.trim());
  const qs = params.toString();
  return apiRequest(`/projects${qs ? `?${qs}` : ''}`, { method: 'GET' });
}

export function fetchProjectById(projectId) {
  return apiRequest(`/projects/${projectId}`, { method: 'GET' });
}

export function createProject(payload) {
  return apiRequest('/projects', { method: 'POST', body: payload });
}

export function updateProject(projectId, payload) {
  return apiRequest(`/projects/${projectId}`, { method: 'PUT', body: payload });
}

export function deleteProject(projectId) {
  return apiRequest(`/projects/${projectId}`, { method: 'DELETE' });
}

export function createTask(projectId, payload) {
  return apiRequest(`/projects/${projectId}/tasks`, { method: 'POST', body: payload });
}

export function updateTask(projectId, taskId, payload) {
  return apiRequest(`/projects/${projectId}/tasks/${taskId}`, {
    method: 'PUT',
    body: payload,
  });
}

export function deleteTask(projectId, taskId) {
  return apiRequest(`/projects/${projectId}/tasks/${taskId}`, { method: 'DELETE' });
}

export function addProjectExpense(projectId, payload) {
  return apiRequest(`/projects/${projectId}/expenses`, { method: 'POST', body: payload });
}

export function logProgressUpdate(payload) {
  return apiRequest('/progress', { method: 'POST', body: payload });
}

export function fetchProjectProgress(projectId) {
  return apiRequest(`/projects/${projectId}/progress`, { method: 'GET' });
}
