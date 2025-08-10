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

type Point = { year: number; equity: number };

const WealthProjection: React.FC<{ series: { year: number; equity: number }[] }> = ({ series }) => {
  const labels = series.map((p) => `Year ${p.year}`);
  const data = {
    labels,
    datasets: [
      {
        label: 'Equity',
        data: series.map((p) => p.equity),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59,130,246,0.2)'
      }
    ]
  };
  const options = {
    responsive: true,
    plugins: {
      legend: { display: false },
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

export default WealthProjection;


