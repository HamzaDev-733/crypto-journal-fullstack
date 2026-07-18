import React from 'react';
import './StatCard.css';

/**
 * tone: 'lime' | 'loss' | 'neutral' — controls the value color.
 */
function StatCard({ label, value, sublabel, tone = 'neutral', index = 0 }) {
  return (
    <div className="glass-card cj-stat-card" style={{ '--i': index }}>
      <div className="cj-stat-label">{label}</div>
      <div className={`cj-stat-value tone-${tone}`}>{value}</div>
      {sublabel && <div className="cj-stat-sub">{sublabel}</div>}
    </div>
  );
}

export default StatCard;
