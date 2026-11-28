export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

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
