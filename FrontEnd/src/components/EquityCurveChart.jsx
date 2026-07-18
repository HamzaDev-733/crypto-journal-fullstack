import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Filler,
  Tooltip,
} from 'chart.js';
import './EquityCurveChart.css';

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Filler, Tooltip);

function EquityCurveChart({ trades }) {
  // Build a running equity curve from trade sequence, starting at 0.
  let running = 0;
  const points = [0, ...trades.map((t) => (running += t.exit - t.entry))];
  const labels = points.map((_, i) => (i === 0 ? 'Start' : `#${i}`));

  const data = {
    labels,
    datasets: [
      {
        data: points,
        fill: true,
        borderColor: '#c6ff4e',
        backgroundColor: 'rgba(198, 255, 78, 0.1)',
        pointBackgroundColor: '#16181a',
        pointBorderColor: '#c6ff4e',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.35,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#26292d',
        titleColor: '#c6ff4e',
        bodyColor: '#eceeef',
        borderColor: 'rgba(198, 255, 78, 0.25)',
        borderWidth: 1,
        padding: 10,
        callbacks: {
          label: (ctx) => `Equity: ${ctx.parsed.y >= 0 ? '+' : ''}${ctx.parsed.y}`,
        },
      },
    },
    scales: {
      x: {
        ticks: { color: '#888e94', font: { family: 'JetBrains Mono', size: 11 } },
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
      },
      y: {
        ticks: { color: '#888e94', font: { family: 'JetBrains Mono', size: 11 } },
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
      },
    },
  };

  return (
    <div className="glass-card cj-equity-panel">
      <div className="cj-panel-title">Equity Curve</div>
      <div className="cj-equity-canvas-wrap">
        {trades.length > 0 ? (
          <Line data={data} options={options} />
        ) : (
          <div className="cj-panel-empty">Add a trade to start plotting your equity curve.</div>
        )}
      </div>
    </div>
  );
}

export default EquityCurveChart;
