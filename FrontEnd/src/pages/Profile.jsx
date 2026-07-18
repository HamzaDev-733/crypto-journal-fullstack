import React, { useEffect, useState } from 'react';
import AppShell from '../layouts/AppShell';
import { USER_NAV_SECTIONS } from '../config/nav';
import { useAuth } from '../hooks/UseAuth';
import { fetchTrades } from '../services/TradeService';
import './Profile.css';

function Profile() {
  const { user } = useAuth();
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchTrades()
      .then((data) => !cancelled && setTrades(data))
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const totalProfit = trades.reduce((sum, t) => sum + (t.exit - t.entry), 0);
  const joined = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    : '—';

  return (
    <AppShell
      brandName="Crypto Journal"
      brandTag="Trading Desk"
      sections={USER_NAV_SECTIONS}
      topbarProps={{ statusLabel: 'ACCOUNT', statusSub: 'Your profile & trading stats' }}
    >
      <div className="cj-profile-wrap">
        <div className="glass-card cj-profile-card">
          <span className="eyebrow">Trader Profile</span>
          <h3 className="cj-profile-title">{user?.name || 'Trader'}</h3>

          <div className="cj-profile-row">
            <span>Email</span>
            <span>{user?.email || '—'}</span>
          </div>
          <div className="cj-profile-row">
            <span>Joined</span>
            <span>{joined}</span>
          </div>

          <div className="cj-profile-stats">
            <h5>Trading Stats</h5>
            {loading ? (
              <div className="panel-loading"><span className="spinner on-dark"></span> Loading stats…</div>
            ) : (
              <>
                <div className="cj-profile-row">
                  <span>Total Trades</span>
                  <span>{trades.length}</span>
                </div>
                <div className="cj-profile-row">
                  <span>Total Profit</span>
                  <span className={`badge-figure ${totalProfit >= 0 ? 'is-profit' : 'is-loss'}`}>
                    {totalProfit >= 0 ? '+' : ''}{totalProfit.toFixed(2)}
                  </span>
                </div>
              </>
            )}
          </div>

          <button className="btn btn-lime" disabled>
            Edit Profile
          </button>
          <p className="cj-profile-note">Profile editing needs a backend endpoint — hook this button up to <code>PATCH /auth/me</code> once one's available.</p>
        </div>
      </div>
    </AppShell>
  );
}

export default Profile;
