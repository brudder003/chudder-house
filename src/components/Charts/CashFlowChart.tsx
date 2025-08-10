import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const labels = ['Status Quo', 'Remodel + HELOC', 'Buy'];

const CashFlowChart: React.FC<{ cashFlows: number[] }> = ({ cashFlows }) => {
  const colors = cashFlows.map((v) => (v < 0 ? '#ef4444' : v < 2000 ? '#f59e0b' : '#10b981'));
  const data = {
    labels,
    datasets: [
      {
        label: 'Monthly Cash Flow',
        data: cashFlows,
        backgroundColor: colors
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
  return <Bar data={data} options={options} />;
};

export default CashFlowChart;


