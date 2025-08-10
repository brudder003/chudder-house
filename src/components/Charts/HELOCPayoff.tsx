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

const HELOCPayoff: React.FC<{ balances: number[] }> = ({ balances }) => {
  const labels = balances.map((_, i) => `${i + 1}`);
  const data = {
    labels,
    datasets: [
      {
        label: 'Balance',
        data: balances,
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239,68,68,0.2)'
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

export default HELOCPayoff;


