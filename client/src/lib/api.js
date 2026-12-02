import { supabase } from './supabase';

const API_BASE = import.meta.env.VITE_API_URL || '';

async function getAuthHeaders() {
  if (!supabase) return {};
  try {
    const { data } = await supabase.auth.getSession();
    const token = data?.session?.access_token;
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}

export async function apiRequest(path, options = {}) {
  const authHeaders = await getAuthHeaders();
  const headers = {
    'Content-Type': 'application/json',
    ...authHeaders,
    ...(options.headers || {})
  };

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers
    });
  } catch {
    throw new Error(
      'Cannot connect to the PageTurner backend server on port 5000. Make sure both the backend and frontend servers are running.'
    );
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const fallbackMsg =
      response.status >= 502
        ? 'PageTurner backend API is unavailable on port 5000. Please start the backend server.'
        : `Request failed (${response.status})`;
    const err = new Error(payload.error || fallbackMsg);
    err.status = response.status;
    err.setupRequired = Boolean(payload.setupRequired);
    throw err;
  }

  return payload;
}
