// Thin fetch wrapper for the Book-A-Meal API (v1).
const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '') + '/api/v1';
const TOKEN_KEY = 'bookameal.token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: token => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY)
};

export class ApiError extends Error {
  constructor(status, code, message, fields) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields || {};
  }
}

let unauthorizedHandler = () => {};
/** Called when an authenticated request comes back 401 (expired or revoked session). */
export function onUnauthorized(handler) {
  unauthorizedHandler = handler;
}

export async function request(path, { method = 'GET', body, signal } = {}) {
  const headers = { Accept: 'application/json' };
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers,
      signal,
      body: body === undefined ? undefined : JSON.stringify(body)
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError(0, 'network_error', "Can't reach Book-A-Meal right now. Check your connection and try again.");
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = (data && data.error) || {};
    if (res.status === 401 && token) unauthorizedHandler(err);
    throw new ApiError(res.status, err.code || 'error', err.message || `Request failed (${res.status}).`, err.fields);
  }
  return data;
}

const qs = params => {
  const search = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== ''));
  const str = search.toString();
  return str ? `?${str}` : '';
};

export const api = {
  signup: body => request('/auth/signup', { method: 'POST', body }),
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  me: () => request('/auth/me'),

  meals: {
    list: () => request('/meals'),
    create: body => request('/meals', { method: 'POST', body }),
    update: (id, body) => request(`/meals/${id}`, { method: 'PATCH', body }),
    remove: id => request(`/meals/${id}`, { method: 'DELETE' })
  },

  menu: {
    forDay: (day, opts) => request(`/menu${qs({ day })}`, opts),
    mine: () => request('/menu/mine'),
    setDay: (day, mealIds) => request(`/menu/mine/${day}`, { method: 'PUT', body: { meal_ids: mealIds } })
  },

  orders: {
    list: (params = {}) => request(`/orders${qs(params)}`),
    place: (items, note) => request('/orders', { method: 'POST', body: { items, note } }),
    setStatus: (id, status) => request(`/orders/${id}`, { method: 'PATCH', body: { status } })
  },

  dashboard: () => request('/dashboard')
};
