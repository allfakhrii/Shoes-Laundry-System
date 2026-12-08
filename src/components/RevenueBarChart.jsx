import { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { formatRupiah } from '../data/mockData';

function formatAxisRupiah(value) {
  if (value === 0) return 'Rp 0';
  if (value >= 1000000) {
    const jt = value / 1000000;
    return `Rp ${Number.isInteger(jt) ? jt : jt.toFixed(1).replace('.', ',')} jt`;
  }
  if (value >= 1000) {
    return `Rp ${Math.round(value / 1000)} rb`;
  }
  return `Rp ${value}`;
}

export function RevenueBarChart({ series = [], theme = 'light' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const isDark = theme === 'dark';
    const textColor = isDark ? '#94a3b8' : '#64748b';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(22, 38, 96, 0.08)';
    const barDefault = isDark ? '#3b82f6' : '#162660';
    const barLatest = isDark ? '#60a5fa' : '#2563eb';
    const tooltipBg = isDark ? '#0f172a' : '#162660';

    const labels = series.map((item) => item.label);
    const values = series.map((item) => item.omzet);
    const backgroundColors = series.map((_, idx) =>
      idx === series.length - 1 ? barLatest : barDefault
    );

    const chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Omzet',
            data: values,
            backgroundColor: backgroundColors,
            hoverBackgroundColor: barLatest,
            borderRadius: 6,
            borderSkipped: false,
            maxBarThickness: 44,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            backgroundColor: tooltipBg,
            titleColor: '#f8fafc',
            bodyColor: '#e2e8f0',
            padding: 10,
            cornerRadius: 8,
            displayColors: false,
            callbacks: {
              label(context) {
                const item = series[context.dataIndex];
                const omzetStr = formatRupiah(context.parsed.y ?? 0);
                return item ? `${omzetStr} (${item.transaksi} transaksi)` : omzetStr;
              },
            },
          },
        },
        scales: {
          x: {
            grid: {
              display: false,
            },
            border: {
              color: gridColor,
            },
            ticks: {
              color: textColor,
              font: {
                family: 'Inter, system-ui, sans-serif',
                size: 12,
                weight: 600,
              },
            },
          },
          y: {
            beginAtZero: true,
            border: {
              display: false,
            },
            grid: {
              color: gridColor,
              tickLength: 0,
            },
            ticks: {
              color: textColor,
              padding: 8,
              font: {
                family: 'Inter, system-ui, sans-serif',
                size: 11.5,
                weight: 500,
              },
              callback(value) {
                return formatAxisRupiah(Number(value));
              },
            },
          },
        },
      },
    });

    return () => {
      chart.destroy();
    };
  }, [series, theme]);

  return (
    <div style={{ height: '270px', width: '100%', position: 'relative' }}>
      <canvas ref={canvasRef} aria-label="Grafik batang omzet" />
    </div>
  );
}
