const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, { status = 0, isNetworkError = false, payload = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.isNetworkError = isNetworkError;
    this.payload = payload;
  }
}

export function getStoredToken() {
  try {
    const raw = sessionStorage.getItem('sb_auth_session');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.token || null;
  } catch {
    return null;
  }
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, headers = {}, auth = true } = options;
  const requestHeaders = {
    'Content-Type': 'application/json',
    ...headers,
  };

  if (auth) {
    const token = getStoredToken();
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      'Backend API server is unreachable. Start the Flask API (Stage 3+) to connect live database services.',
      { status: 0, isNetworkError: true }
    );
  }

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const proxyOrServerDown = response.status >= 500 && !payload;
    const message = proxyOrServerDown
      ? 'Flask backend server (127.0.0.1:5000) is not running or unreachable. Start backend/run.py and verify MySQL credentials in .env.'
      : payload?.error ||
        payload?.message ||
        (response.status === 404
          ? 'API endpoint is not active yet.'
          : `Request failed with status ${response.status}.`);
    throw new ApiError(message, {
      status: response.status,
      isNetworkError: proxyOrServerDown,
      payload,
    });
  }

  return payload;
}

export { API_BASE_URL };
