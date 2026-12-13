const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');

let unauthorizedHandler = null;

export function registerUnauthorizedHandler(fn) {
  unauthorizedHandler = typeof fn === 'function' ? fn : null;
}

export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    body,
    headers = {},
    skipUnauthorizedHandler = false,
    responseType = 'json'
  } = options;

  const url = path.startsWith('http') ? path : `${API_BASE}${path.startsWith('/') ? '' : '/'}${path}`;

  const fetchHeaders = { ...headers };
  if (body !== undefined && !(body instanceof FormData) && !fetchHeaders['Content-Type']) {
    fetchHeaders['Content-Type'] = 'application/json';
  }

  const response = await fetch(url, {
    method,
    headers: fetchHeaders,
    credentials: 'include',
    body: body !== undefined ? (typeof body === 'string' || body instanceof FormData ? body : JSON.stringify(body)) : undefined
  });

  if (response.status === 401 && !skipUnauthorizedHandler && unauthorizedHandler) {
    unauthorizedHandler();
  }

  if (responseType === 'blob') {
    if (!response.ok) {
      const errJson = await response.json().catch(() => ({}));
      const err = new Error(errJson.message || 'Permintaan gagal diproses.');
      err.status = response.status;
      throw err;
    }
    return response.blob();
  }

  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(json.message || 'Terjadi kesalahan pada server.');
    err.status = response.status;
    err.data = json;
    throw err;
  }

  return json;
}

export const authApi = {
  me: () => apiRequest('/auth/me', { skipUnauthorizedHandler: true }),
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: payload, skipUnauthorizedHandler: true }),
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: payload, skipUnauthorizedHandler: true }),
  logout: () => apiRequest('/auth/logout', { method: 'POST', skipUnauthorizedHandler: true }),
  updateProfile: (payload) => apiRequest('/auth/profile', { method: 'PUT', body: payload }),
  changePassword: (payload) => apiRequest('/auth/change-password', { method: 'POST', body: payload }),
  resendVerification: () => apiRequest('/auth/resend-verification', { method: 'POST' }),
  verifyEmail: (token) => apiRequest('/auth/verify-email', { method: 'POST', body: { token }, skipUnauthorizedHandler: true }),
  forgotPassword: (email) => apiRequest('/auth/forgot-password', { method: 'POST', body: { email }, skipUnauthorizedHandler: true }),
  resetPassword: (payload) => apiRequest('/auth/reset-password', { method: 'POST', body: payload, skipUnauthorizedHandler: true })
};

export const historyApi = {
  list: (method = null) => apiRequest(method ? `/history?method=${encodeURIComponent(method)}` : '/history'),
  summary: () => apiRequest('/history/summary'),
  detail: (id) => apiRequest(`/history/${encodeURIComponent(id)}`),
  save: (payload) => apiRequest('/history', { method: 'POST', body: payload }),
  remove: (id) => apiRequest(`/history/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  downloadPdf: async (id) => {
    const blob = await apiRequest(`/history/${encodeURIComponent(id)}/pdf`, {
      method: 'POST',
      responseType: 'blob'
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CareerLens_Riwayat_${id}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }
};

export const savedCareersApi = {
  list: () => apiRequest('/saved-careers'),
  save: (payload) => apiRequest('/saved-careers', { method: 'POST', body: payload }),
  remove: (roleId) => apiRequest(`/saved-careers/${encodeURIComponent(roleId)}`, { method: 'DELETE' })
};

export const progressApi = {
  list: () => apiRequest('/progress'),
  toggle: (payload) => apiRequest('/progress/toggle', { method: 'POST', body: payload }),
  remove: (id) => apiRequest(`/progress/${encodeURIComponent(id)}`, { method: 'DELETE' })
};

export default API_BASE;
