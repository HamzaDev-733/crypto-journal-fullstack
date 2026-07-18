// Auth-related API calls. Expected backend endpoints:
//   POST /auth/login     { email, password }        -> { token, user }
//   POST /auth/register  { name, email, password }  -> { token, user }
//   GET  /auth/me         (auth'd)                   -> { user }
//   POST /auth/logout     (auth'd)                   -> 204
import api from './api';

export async function loginUser(credentials) {
  const { data } = await api.post('/auth/login', credentials);
  return data; // { token, user }
}

export async function registerUser(payload) {
  const { data } = await api.post('/auth/register', payload);
  return data; // { token, user }
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data.user ?? data;
}

export async function logoutUser() {
  try {
    await api.post('/auth/logout');
  } catch {
    // Logout should still succeed locally even if the request fails
    // (e.g. token already expired) — nothing to do here.
  }
}
