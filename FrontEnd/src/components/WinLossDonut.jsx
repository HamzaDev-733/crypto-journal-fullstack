import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip } from 'chart.js';
import './WinLossDonut.css';

ChartJS.register(ArcElement, Tooltip);

function WinLossDonut({ trades }) {
  const wins = trades.filter((t) => t.exit - t.entry > 0).length;
  const losses = trades.filter((t) => t.exit - t.entry < 0).length;
  const breakeven = trades.filter((t) => t.exit - t.entry === 0).length;
  const total = trades.length;

  const pct = (n) => (total > 0 ? ((n / total) * 100).toFixed(1) : '0.0');

  const data = {
    labels: ['Wins', 'Losses', 'Breakeven'],
    datasets: [
      {
        data: total > 0 ? [wins, losses, breakeven] : [1],
        backgroundColor: total > 0 ? ['#c6ff4e', '#ff7a6e', '#5a5f64'] : ['#26292d'],
        borderColor: '#1e2124',
        borderWidth: 3,
        hoverOffset: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: total > 0,
        backgroundColor: '#26292d',
        titleColor: '#c6ff4e',
        bodyColor: '#eceeef',
        borderColor: 'rgba(198, 255, 78, 0.25)',
        borderWidth: 1,
        padding: 10,
      },
    },
  };

  const legend = [
    { label: 'Wins', value: wins, color: 'var(--lime)' },
    { label: 'Losses', value: losses, color: 'var(--loss)' },
    { label: 'Breakeven', value: breakeven, color: 'var(--gray-700)' },
  ];

  return (
    <div className="glass-card cj-donut-panel">
      <div className="cj-panel-title">Win / Loss Distribution</div>
      <div className="cj-donut-body">
        <div className="cj-donut-canvas-wrap">
          <Doughnut data={data} options={options} />
          <div className="cj-donut-center">
            <div className="cj-donut-total">{total}</div>
            <div className="cj-donut-total-label">Total Trades</div>
          </div>
        </div>
        <ul className="cj-donut-legend">
          {legend.map((row) => (
            <li key={row.label}>
              <span className="cj-legend-dot" style={{ background: row.color }}></span>
              <div>
                <div className="cj-legend-label">{row.label}</div>
                <div className="cj-legend-value">
                  {row.value} ({pct(row.value)}%)
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default WinLossDonut;
