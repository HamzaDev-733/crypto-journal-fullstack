import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/UseAuth';
import './Topbar.css';

function Topbar({ onMenuClick, statusLabel = 'PAPER TRADING', statusSub, stats }) {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="cj-topbar">
      <button className="cj-menu-toggle" onClick={onMenuClick} aria-label="Toggle menu">
        <i className="bi bi-list"></i>
      </button>

      <div className="cj-topbar-status">
        <span className="cj-status-pill">
          <i className="bi bi-file-earmark-text-fill"></i> {statusLabel}
        </span>
        {statusSub && <span className="cj-status-sub d-none d-md-inline">{statusSub}</span>}
      </div>

      <div className="cj-topbar-right">
        {stats && <span className="cj-topbar-stats d-none d-sm-inline">{stats}</span>}
        {isAuthenticated && (
          <div className="cj-user-menu">
            <div className="cj-user-avatar">{(user?.name || 'U').charAt(0).toUpperCase()}</div>
            <span className="cj-user-name d-none d-md-inline">{user?.name || 'Trader'}</span>
            <button className="cj-logout-btn" onClick={handleLogout} title="Log out">
              <i className="bi bi-box-arrow-right"></i>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default Topbar;
