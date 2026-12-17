const tokenKey = 'chisto-token';
let onExpired = () => {};

export function getToken() {
  return localStorage.getItem(tokenKey);
}

export function setToken(token) {
  if (token) localStorage.setItem(tokenKey, token);
  else localStorage.removeItem(tokenKey);
}

export function setExpiryHandler(handler) {
  onExpired = handler;
}

function mapKeys(value, rename) {
  if (Array.isArray(value)) return value.map((item) => mapKeys(item, rename));
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [rename(key), mapKeys(item, rename)]),
    );
  }
  return value;
}

async function request(path, { method = 'GET', body, signal, auth = true } = {}) {
  const headers = { Accept: 'application/json' };
  const token = auth ? getToken() : null;
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch('/api' + path, {
      method,
      signal,
      headers,
      body:
        body === undefined
          ? undefined
          : JSON.stringify(
              mapKeys(body, (key) => key.replace(/[A-Z]/g, (letter) => '_' + letter.toLowerCase())),
            ),
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('Не удалось связаться с сервером. Попробуйте ещё раз.');
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    if (response.status === 401 && token && getToken() === token) {
      setToken(null);
      onExpired();
    }
    const message = typeof data?.detail === 'string' ? data.detail : 'Сервер не смог обработать запрос.';
    const error = new Error(response.status === 422 ? 'Проверьте введённые данные.' : message);
    error.status = response.status;
    throw error;
  }

  return mapKeys(data, (key) => key.replace(/_([a-z0-9])/g, (_, letter) => letter.toUpperCase()));
}

function post(path, body, auth = true) {
  return request(path, { method: 'POST', body, auth });
}

export const api = {
  me: (signal) => request('/auth/me', { signal }),
  login: (email, password) => post('/auth/login', { email, password }, false),
  registerClient: (values) => post('/auth/register/client', values, false),
  registerCompany: (values) => post('/auth/register/company', values, false),
  catalog: (query, signal) => request('/catalog/services?' + query, { signal, auth: false }),
  service: (id, signal) => request(`/services/${id}`, { signal, auth: false }),
  company: (id, signal) => request(`/companies/${id}`, { signal, auth: false }),
  myOrders: (signal) => request('/orders/my', { signal }),
  createOrder: (values) => post('/orders', values),
  cancelOrder: (id) => post(`/orders/${id}/cancel`),
  leaveReview: (id, rating, text) => post(`/orders/${id}/review`, { rating, text }),
  partnerMembers: (signal) => request('/partner/members', { signal }),
  addMember: (values) => post('/partner/members', values),
  toggleMember: (id) => post(`/partner/members/${id}/toggle`),
  partnerProfile: (signal) => request('/partner/profile', { signal }),
  updateProfile: (body) => request('/partner/profile', { method: 'PUT', body }),
  partnerServices: (signal) => request('/partner/services', { signal }),
  createService: (values) => post('/partner/services', values),
  updateService: (id, body) => request(`/partner/services/${id}`, { method: 'PUT', body }),
  deleteService: (id) => request(`/partner/services/${id}`, { method: 'DELETE' }),
  partnerOrders: (signal) => request('/partner/orders', { signal }),
  acceptOrder: (id) => post(`/partner/orders/${id}/accept`),
  rejectOrder: (id, reason) => post(`/partner/orders/${id}/reject`, { reason }),
  completeOrder: (id) => post(`/partner/orders/${id}/complete`),
  adminCompanies: (signal) => request('/admin/companies', { signal }),
  toggleCompany: (id) => post(`/admin/companies/${id}/toggle`),
  adminServices: (signal) => request('/admin/services', { signal }),
  adminReviews: (signal) => request('/admin/reviews', { signal }),
  adminDeleteService: (id) => request(`/admin/services/${id}`, { method: 'DELETE' }),
  adminDeleteReview: (id) => request(`/admin/reviews/${id}`, { method: 'DELETE' }),
};
