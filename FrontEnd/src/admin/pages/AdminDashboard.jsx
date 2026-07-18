import React, { useEffect, useState } from 'react';
import AppShell from '../../layouts/AppShell';
import StatCard from '../../components/StatCard';
import { ADMIN_NAV_SECTIONS } from '../../config/nav';
import { fetchAdminStats, fetchAdminTrades } from '../../services/AdminService';
import './AdminDashboard.css';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentTrades, setRecentTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const [statsData, tradesData] = await Promise.all([fetchAdminStats(), fetchAdminTrades()]);
        if (!cancelled) {
          setStats(statsData);
          setRecentTrades(tradesData.slice(0, 6));
          setConnected(true);
        }
      } catch {
        if (!cancelled) setConnected(false);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AppShell
      brandName="Crypto Journal"
      brandTag="Admin Console"
      sections={ADMIN_NAV_SECTIONS}
      topbarProps={{ statusLabel: 'ADMIN', statusSub: 'Platform overview' }}
    >
      <div className="cj-admin-header">
        <h1>Admin Overview</h1>
        <p>Platform-wide stats across every trader.</p>
      </div>

      {!connected && !loading && (
        <div className="alert-banner is-info">
          <i className="bi bi-plug"></i> No admin API connected yet — wire up <code>GET /admin/stats</code> and{' '}
          <code>GET /admin/trades</code> in <code>services/AdminService.js</code> to see live data here.
        </div>
      )}

      {loading ? (
        <div className="panel-loading"><span className="spinner on-dark"></span> Loading platform stats…</div>
      ) : (
        <>
          <div className="cj-stat-grid">
            <StatCard index={0} label="Total Users" value={stats?.totalUsers ?? 0} sublabel="Registered traders" tone="lime" />
            <StatCard index={1} label="Total Trades" value={stats?.totalTrades ?? 0} sublabel="Logged across all users" tone="neutral" />
            <StatCard index={2} label="Total Volume" value={`${stats?.totalVolume ?? 0}`} sublabel="Sum of entry prices" tone="neutral" />
            <StatCard index={3} label="Active Today" value={stats?.activeToday ?? 0} sublabel="Users active in 24h" tone="lime" />
          </div>

          <div className="glass-card cj-admin-recent">
            <div className="cj-panel-title">Recent Trades</div>
            <table className="table cj-ledger-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Coin</th>
                  <th>Entry</th>
                  <th>Exit</th>
                  <th>P&L</th>
                </tr>
              </thead>
              <tbody>
                {recentTrades.length > 0 ? (
                  recentTrades.map((t, i) => {
                    const pnl = t.exit - t.entry;
                    return (
                      <tr key={t.id ?? i} style={{ '--row': i }}>
                        <td>{t.userName || t.userEmail || '—'}</td>
                        <td>{t.coin}</td>
                        <td>{t.entry}</td>
                        <td>{t.exit}</td>
                        <td>
                          <span className={`badge-figure ${pnl >= 0 ? 'is-profit' : 'is-loss'}`}>
                            {pnl >= 0 ? `+${pnl}` : pnl}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr className="cj-empty-row">
                    <td colSpan="5">No trade activity to show yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </AppShell>
  );
}

export default AdminDashboard;
