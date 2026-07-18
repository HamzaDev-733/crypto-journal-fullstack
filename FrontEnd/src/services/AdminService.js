// Admin-only API calls. Expected backend endpoints (auth'd + admin role):
//   GET   /admin/stats             -> { totalUsers, totalTrades, totalVolume, activeToday }
//   GET   /admin/users             -> { users: [...] }
//   PATCH /admin/users/:id/status   { status } -> { user }
//   GET   /admin/trades            -> { trades: [...] }  (all users' trades)
import api from './api';

export async function fetchAdminStats() {
  const { data } = await api.get('/admin/stats');
  return data;
}

export async function fetchAdminUsers() {
  const { data } = await api.get('/admin/users');
  return data.users ?? data;
}

export async function updateUserStatus(userId, status) {
  const { data } = await api.patch(`/admin/users/${userId}/status`, { status });
  return data.user ?? data;
}

export async function fetchAdminTrades() {
  const { data } = await api.get('/admin/trades');
  return data.trades ?? data;
}
