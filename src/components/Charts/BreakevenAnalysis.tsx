import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  Legend
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Tooltip, Legend);

const BreakevenAnalysis: React.FC<{ series: { status: number[]; remodel: number[]; buy: number[] } }> = ({ series }) => {
  const length = Math.max(series.status.length, series.remodel.length, series.buy.length);
  const labels = Array.from({ length }, (_, i) => `${i + 1}`);
  const data = {
    labels,
    datasets: [
      { label: 'Status Quo', data: series.status, borderColor: '#6b7280', backgroundColor: 'rgba(107,114,128,0.2)' },
      { label: 'Remodel + HELOC', data: series.remodel, borderColor: '#f59e0b', backgroundColor: 'rgba(245,158,11,0.2)' },
      { label: 'Buy', data: series.buy, borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.2)' }
    ]
  };
  const options = {
    responsive: true,
    plugins: {
      legend: { display: true },
      tooltip: {
        callbacks: {
          label: (ctx: any) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(ctx.parsed.y)
        }
      }
    },
    scales: {
      y: {
        ticks: {
          callback: (v: any) => `$${Number(v).toLocaleString()}`
        }
      }
    }
  } as const;
  return <Line data={data} options={options} />;
};

export default BreakevenAnalysis;


