// Centralized API client. Every service file should import `api`
// from here rather than calling axios directly, so base URL and
// auth headers are handled in exactly one place.
import axios from 'axios';

// Set REACT_APP_API_URL in a .env file to point at your backend,
// e.g. REACT_APP_API_URL=http://localhost:5000/api
// Falls back to http://localhost:5000/api for local development.
export const API_BASE_URL =
  process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach the stored auth token to every outgoing request, if present.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cj_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Centralize 401 handling: if the backend says our token is invalid
// or expired, clear it so the app falls back to a logged-out state.
// The AuthContext listens for this event to update React state too.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('cj_token');
      window.dispatchEvent(new CustomEvent('cj:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export default api;
