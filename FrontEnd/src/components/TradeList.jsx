// 1. Import React
import React from 'react';
import './TradeList.css';

// 2. TradeList Component
function TradeList({ trades, onDelete }) {
  return (
    <div className="glass-card cj-ledger">
      <span className="eyebrow">Ledger</span>
      <h3 className="cj-ledger-title">Trade History</h3>

      {/* 3. Table */}
      <table className="table cj-ledger-table">
        <thead>
          <tr>
            <th>Coin</th>
            <th>Entry</th>
            <th>Exit</th>
            <th>Profit/Loss</th>
            {onDelete && <th className="cj-col-actions"></th>}
          </tr>
        </thead>
        <tbody>
          {/* 4. Map through trades */}
          {trades.length > 0 ? (
            trades.map((trade, index) => {
              const pnl = trade.exit - trade.entry;
              const isProfit = pnl >= 0;
              return (
                <tr key={trade.id ?? index} style={{ '--row': index }}>
                  <td>{trade.coin}</td>
                  <td>{trade.entry}</td>
                  <td>{trade.exit}</td>
                  <td>
                    <span className={`badge-figure ${isProfit ? 'is-profit' : 'is-loss'}`}>
                      {isProfit ? `+${pnl}` : pnl}
                    </span>
                  </td>
                  {onDelete && (
                    <td className="cj-col-actions">
                      <button
                        className="cj-row-delete"
                        onClick={() => onDelete(trade, index)}
                        aria-label={`Delete ${trade.coin} trade`}
                        title="Delete trade"
                      >
                        <i className="bi bi-trash3"></i>
                      </button>
                    </td>
                  )}
                </tr>
              );
            })
          ) : (
            <tr className="cj-empty-row">
              <td colSpan={onDelete ? 5 : 4}>
                No trades added yet — log your first one on the left.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

// 5. Export Component
export default TradeList;
