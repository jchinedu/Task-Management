// Thin fetch wrapper: builds the request, attaches the bearer token when
// present, and normalizes error handling so callers just await a promise.
const API_BASE = 'http://localhost:3000/api';

function getToken() {
  return localStorage.getItem('tm_token');
}

function setToken(token) {
  if (token) localStorage.setItem('tm_token', token);
  else localStorage.removeItem('tm_token');
}

async function apiRequest(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try { data = await res.json(); } catch (_) { /* empty body, fine */ }

  if (!res.ok) {
    const message = (data && data.error) || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    err.details = data && data.details;
    throw err;
  }

  return data;
}

const api = {
  register: (email, password) => apiRequest('/auth/register', { method: 'POST', body: { email, password } }),
  login: (email, password) => apiRequest('/auth/login', { method: 'POST', body: { email, password } }),
  logout: () => apiRequest('/auth/logout', { method: 'POST', auth: true }),
  listTasks: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.status) params.set('status', filters.status);
    if (filters.priority) params.set('priority', filters.priority);
    const qs = params.toString();
    return apiRequest(`/tasks${qs ? `?${qs}` : ''}`, { auth: true });
  },
  createTask: (task) => apiRequest('/tasks', { method: 'POST', body: task, auth: true }),
  updateTask: (id, patch) => apiRequest(`/tasks/${id}`, { method: 'PATCH', body: patch, auth: true }),
  deleteTask: (id) => apiRequest(`/tasks/${id}`, { method: 'DELETE', auth: true }),
};
