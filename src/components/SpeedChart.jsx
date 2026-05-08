/* ========================================
   Speed Chart Component
   Chart.js line chart for ISS speed history
   ======================================== */

import { useRef, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useStore } from '../store/store';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);

export default function SpeedChart() {
  const { state } = useStore();
  const { speeds } = state.iss;
  const chartRef = useRef(null);

  const data = {
    labels: speeds.map((_, i) => ''),
    datasets: [
      {
        label: 'Speed (km/h)',
        data: speeds,
        borderColor: '#3b82f6',
        backgroundColor: (ctx) => {
          const canvas = ctx.chart.ctx;
          const gradient = canvas.createLinearGradient(0, 0, 0, 160);
          gradient.addColorStop(0, 'rgba(59, 130, 246, 0.3)');
          gradient.addColorStop(1, 'rgba(59, 130, 246, 0.0)');
          return gradient;
        },
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 4,
        pointHoverBackgroundColor: '#3b82f6',
        pointHoverBorderColor: '#fff',
        pointHoverBorderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      tooltip: {
        backgroundColor: 'rgba(10, 14, 23, 0.9)',
        borderColor: 'rgba(59, 130, 246, 0.3)',
        borderWidth: 1,
        titleFont: { family: 'Inter', size: 11 },
        bodyFont: { family: 'JetBrains Mono', size: 12 },
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => `${ctx.raw.toLocaleString()} km/h`,
        },
      },
      legend: { display: false },
    },
    scales: {
      x: {
        display: false,
      },
      y: {
        display: true,
        grid: {
          color: 'rgba(255, 255, 255, 0.04)',
          drawBorder: false,
        },
        ticks: {
          color: '#64748b',
          font: { family: 'JetBrains Mono', size: 10 },
          maxTicksLimit: 4,
          callback: (v) => (v / 1000).toFixed(0) + 'k',
        },
        border: { display: false },
      },
    },
    animation: {
      duration: 500,
      easing: 'easeInOutQuart',
    },
  };

  return (
    <div className="panel" id="speed-chart-panel">
      <div className="panel-header">
        <span className="panel-title">
          <span className="icon">📈</span> Speed History
        </span>
        <span className="panel-badge live">LIVE</span>
      </div>
      <div className="panel-body" style={{ padding: '8px 12px' }}>
        <div className="chart-container">
          {speeds.length > 1 ? (
            <Line ref={chartRef} data={data} options={options} />
          ) : (
            <div className="loading-state">
              <div className="spinner"></div>
              <span style={{ fontSize: '0.75rem' }}>Collecting speed data...</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
