import React, { useEffect, useState } from 'react';
import AppShell from '../../layouts/AppShell';
import { ADMIN_NAV_SECTIONS } from '../../config/nav';
import { fetchAdminTrades } from '../../services/AdminService';
import './AdminUsers.css';

function AdminTrades() {
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetchAdminTrades()
      .then((data) => {
        if (!cancelled) {
          setTrades(data);
          setConnected(true);
        }
      })
      .catch(() => !cancelled && setConnected(false))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = trades.filter(
    (t) =>
      t.coin?.toLowerCase().includes(search.toLowerCase()) ||
      t.userName?.toLowerCase().includes(search.toLowerCase()) ||
      t.userEmail?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppShell
      brandName="Crypto Journal"
      brandTag="Admin Console"
      sections={ADMIN_NAV_SECTIONS}
      topbarProps={{ statusLabel: 'ADMIN', statusSub: `${trades.length} trades logged platform-wide` }}
    >
      <div className="cj-admin-header">
        <h1>All Trades</h1>
        <p>Every trade logged across every trader, in one ledger.</p>
      </div>

      {!connected && !loading && (
        <div className="alert-banner is-info">
          <i className="bi bi-plug"></i> No admin API connected yet — wire up <code>GET /admin/trades</code> in{' '}
          <code>services/AdminService.js</code> to see real trade activity here.
        </div>
      )}

      <div className="glass-card cj-admin-table-panel">
        <div className="cj-admin-table-toolbar">
          <div className="cj-panel-title">Trade Ledger</div>
          <input
            type="text"
            className="form-control field-input cj-user-search"
            placeholder="Search by coin or trader…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="panel-loading"><span className="spinner on-dark"></span> Loading trades…</div>
        ) : (
          <table className="table cj-ledger-table">
            <thead>
              <tr>
                <th>Trader</th>
                <th>Coin</th>
                <th>Entry</th>
                <th>Exit</th>
                <th>P&L</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? (
                filtered.map((t, i) => {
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
                  <td colSpan="5">No trades found.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </AppShell>
  );
}

export default AdminTrades;
