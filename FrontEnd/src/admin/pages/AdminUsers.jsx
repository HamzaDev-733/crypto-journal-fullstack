import React, { useEffect, useState } from 'react';
import AppShell from '../../layouts/AppShell';
import { ADMIN_NAV_SECTIONS } from '../../config/nav';
import { fetchAdminUsers, updateUserStatus } from '../../services/AdminService';
import './AdminUsers.css';

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetchAdminUsers()
      .then((data) => {
        if (!cancelled) {
          setUsers(data);
          setConnected(true);
        }
      })
      .catch(() => !cancelled && setConnected(false))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleStatus = async (userToToggle) => {
    const nextStatus = userToToggle.status === 'active' ? 'suspended' : 'active';
    const previous = users;
    setUsers((prev) => prev.map((u) => (u.id === userToToggle.id ? { ...u, status: nextStatus } : u)));
    try {
      await updateUserStatus(userToToggle.id, nextStatus);
    } catch {
      setUsers(previous);
    }
  };

  const filtered = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppShell
      brandName="Crypto Journal"
      brandTag="Admin Console"
      sections={ADMIN_NAV_SECTIONS}
      topbarProps={{ statusLabel: 'ADMIN', statusSub: `${users.length} registered users` }}
    >
      <div className="cj-admin-header">
        <h1>Users</h1>
        <p>Manage every trader registered on the platform.</p>
      </div>

      {!connected && !loading && (
        <div className="alert-banner is-info">
          <i className="bi bi-plug"></i> No admin API connected yet — wire up <code>GET /admin/users</code> in{' '}
          <code>services/AdminService.js</code> to manage real users here.
        </div>
      )}

      <div className="glass-card cj-admin-table-panel">
        <div className="cj-admin-table-toolbar">
          <div className="cj-panel-title">All Users</div>
          <input
            type="text"
            className="form-control field-input cj-user-search"
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="panel-loading"><span className="spinner on-dark"></span> Loading users…</div>
        ) : (
          <table className="table cj-ledger-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Joined</th>
                <th>Trades</th>
                <th>Status</th>
                <th className="cj-col-actions"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? (
                filtered.map((u, i) => (
                  <tr key={u.id ?? i} style={{ '--row': i }}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}</td>
                    <td>{u.tradeCount ?? 0}</td>
                    <td>
                      <span className={`status-pill ${u.status === 'active' ? 'is-active' : 'is-inactive'}`}>
                        {u.status || 'active'}
                      </span>
                    </td>
                    <td className="cj-col-actions">
                      <button className="btn-ghost cj-toggle-btn" onClick={() => toggleStatus(u)}>
                        {u.status === 'active' ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr className="cj-empty-row">
                  <td colSpan="6">No users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </AppShell>
  );
}

export default AdminUsers;
