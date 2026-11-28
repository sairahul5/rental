const envApiUrl = import.meta.env.VITE_API_URL;
const isLocalHost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
const isMalformedEnvUrl = !envApiUrl || envApiUrl.includes('://:');
export const API_BASE_URL = (!isLocalHost || isMalformedEnvUrl)
  ? `${window.location.protocol}//${window.location.hostname}:8080`
  : envApiUrl;
export const ADMIN_EMAIL = 'sairahuladabala123@gmail.com';

export function getAuthHeaders(includeContentType = false) {
  const headers = {};
  if (includeContentType) {
    headers['Content-Type'] = 'application/json';
  }
  const token = localStorage.getItem('auth_token');
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export function getCurrentUser() {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function isAuthorizedAdmin() {
  const token = localStorage.getItem('auth_token');
  const user = getCurrentUser();
  if (!token || !user) return false;
  return (
    String(user.role || '').toUpperCase() === 'ADMIN' &&
    String(user.email || '').toLowerCase() === ADMIN_EMAIL
  );
}

export async function logoutSession() {
  const token = localStorage.getItem('auth_token');
  localStorage.removeItem('auth_token');
  localStorage.removeItem('user');

  if (!token) {
    return;
  }

  try {
    await fetch(`${API_BASE_URL}/api/auth/logout`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      credentials: 'include',
    });
  } catch (err) {
    console.warn('Logout request failed:', err);
  }
}
