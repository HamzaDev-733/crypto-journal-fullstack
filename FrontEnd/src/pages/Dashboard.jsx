import React, { useEffect, useState, useMemo } from 'react';
import AppShell from '../layouts/AppShell';
import StatCard from '../components/StatCard';
import EquityCurveChart from '../components/EquityCurveChart';
import WinLossDonut from '../components/WinLossDonut';
import { USER_NAV_SECTIONS } from '../config/nav';
import { fetchTrades } from '../services/TradeService';
import './Dashboard.css';

function Dashboard() {
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const data = await fetchTrades();
        if (!cancelled) setTrades(data);
      } catch {
        // No backend connected yet — show an empty dashboard rather
        // than crashing, but let the person know why it's empty.
        if (!cancelled) setError('Could not reach the server — showing local data only.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const metrics = useMemo(() => {
    const total = trades.length;
    const pnls = trades.map((t) => t.exit - t.entry);
    const wins = pnls.filter((p) => p > 0);
    const losses = pnls.filter((p) => p < 0);
    const breakeven = pnls.filter((p) => p === 0);

    const winRate = total > 0 ? ((wins.length / total) * 100).toFixed(1) : '0.0';
    const grossProfit = wins.reduce((a, b) => a + b, 0);
    const grossLoss = Math.abs(losses.reduce((a, b) => a + b, 0));
    const profitFactor = grossLoss > 0 ? (grossProfit / grossLoss).toFixed(2) : grossProfit > 0 ? '∞' : '0.00';
    const totalPnl = pnls.reduce((a, b) => a + b, 0);

    // Simplified Sharpe-style ratio: mean return / stdev of returns.
    let sharpe = '0.00';
    if (pnls.length > 1) {
      const mean = pnls.reduce((a, b) => a + b, 0) / pnls.length;
      const variance = pnls.reduce((a, b) => a + (b - mean) ** 2, 0) / pnls.length;
      const stdev = Math.sqrt(variance);
      sharpe = stdev > 0 ? (mean / stdev).toFixed(2) : '0.00';
    }

    return {
      total,
      winRate,
      profitFactor,
      totalPnl,
      sharpe,
      wins: wins.length,
      losses: losses.length,
      breakeven: breakeven.length,
    };
  }, [trades]);

  return (
    <AppShell
      brandName="Crypto Journal"
      brandTag="Trading Desk"
      sections={USER_NAV_SECTIONS}
      topbarProps={{
        statusLabel: 'PAPER TRADING',
        statusSub: 'Practice mode — no real money at risk',
        stats: `Trades: ${metrics.total} | Total P&L: ${metrics.totalPnl >= 0 ? '+' : ''}${metrics.totalPnl.toFixed(2)}`,
      }}
    >
      <div className="cj-dash-header">
        <div>
          <h1>Performance Analytics</h1>
          <p>An overview of how your trades are stacking up.</p>
        </div>
        <select className="form-select cj-range-select" defaultValue="all">
          <option value="all">All Time</option>
          <option value="30d">Last 30 Days</option>
          <option value="7d">Last 7 Days</option>
        </select>
      </div>

      {error && <div className="alert-banner is-info"><i className="bi bi-info-circle"></i> {error}</div>}

      {loading ? (
        <div className="panel-loading"><span className="spinner on-dark"></span> Loading your dashboard…</div>
      ) : (
        <>
          <div className="cj-stat-grid">
            <StatCard index={0} label="Win Rate" value={`${metrics.winRate}%`} sublabel={`${metrics.wins}W / ${metrics.losses}L / ${metrics.breakeven}BE`} tone="lime" />
            <StatCard index={1} label="Profit Factor" value={metrics.profitFactor} sublabel="Gross Profit / Gross Loss" tone="lime" />
            <StatCard index={2} label="Sharpe Ratio" value={metrics.sharpe} sublabel="Risk-adjusted returns" tone="neutral" />
            <StatCard index={3} label="Total P&L" value={`${metrics.totalPnl >= 0 ? '+' : ''}${metrics.totalPnl.toFixed(2)}`} sublabel={`${metrics.total} trades`} tone={metrics.totalPnl >= 0 ? 'lime' : 'loss'} />
          </div>

          <div className="cj-panel-grid">
            <EquityCurveChart trades={trades} />
            <WinLossDonut trades={trades} />
          </div>
        </>
      )}
    </AppShell>
  );
}

export default Dashboard;
