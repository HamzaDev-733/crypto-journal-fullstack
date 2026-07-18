// 1. Import React + useState
import React, { useState } from 'react';
import './TradeForm.css';

// 2. TradeForm Component
function TradeForm({ onAddTrade }) {
  // 3. State Variables
  const [coin, setCoin] = useState('');
  const [entry, setEntry] = useState('');
  const [exit, setExit] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // 4. Handle Submit Function
  const handleSubmit = async (e) => {
    e.preventDefault();

    const trade = {
      coin,
      entry: Number(entry),
      exit: Number(exit),
    };

    // Send the new trade up to the parent page so it lands in the
    // ledger, equity curve, and stat cards.
    setSubmitting(true);
    try {
      if (onAddTrade) await onAddTrade(trade);
      setCoin('');
      setEntry('');
      setExit('');
    } finally {
      setSubmitting(false);
    }
  };

  // 5. JSX Return
  return (
    <div className="glass-card ticket-edge cj-ticket">
      <span className="eyebrow">Order Ticket</span>
      <h3 className="cj-ticket-title">Add Trade</h3>
      <p className="cj-ticket-sub">Log an entry and exit to add it to your ledger.</p>
      <form onSubmit={handleSubmit}>
        <div className="cj-field">
          <label className="field-label">Coin Name</label>
          <input
            type="text"
            className="form-control field-input"
            value={coin}
            onChange={(e) => setCoin(e.target.value)}
            placeholder="e.g. BTC"
            required
          />
        </div>
        <div className="cj-field">
          <label className="field-label">Entry Price</label>
          <input
            type="number"
            className="form-control field-input"
            value={entry}
            onChange={(e) => setEntry(e.target.value)}
            placeholder="e.g. 30000"
            required
          />
        </div>
        <div className="cj-field">
          <label className="field-label">Exit Price</label>
          <input
            type="number"
            className="form-control field-input"
            value={exit}
            onChange={(e) => setExit(e.target.value)}
            placeholder="e.g. 32000"
            required
          />
        </div>
        <button type="submit" className="btn btn-lime" disabled={submitting}>
          {submitting ? <span className="spinner"></span> : 'Add Trade'}
        </button>
      </form>
    </div>
  );
}

// 6. Export Component
export default TradeForm;
