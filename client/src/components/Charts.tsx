import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar, Pie, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface ChartProps {
  data: any;
  options?: any;
  height?: number;
}

export function LineChart({ data, options, height = 300 }: ChartProps) {
  return (
    <div style={{ height: `${height}px`, position: 'relative' }}>
      <Line
        data={data}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: true,
              position: 'top' as const,
            },
          },
          scales: {
            y: {
              beginAtZero: true,
            },
          },
          ...options,
        }}
      />
    </div>
  );
}

export function BarChart({ data, options, height = 300 }: ChartProps) {
  return (
    <div style={{ height: `${height}px`, position: 'relative' }}>
      <Bar
        data={data}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: true,
              position: 'top' as const,
            },
          },
          scales: {
            y: {
              beginAtZero: true,
            },
          },
          ...options,
        }}
      />
    </div>
  );
}

export function PieChart({ data, options, height = 300 }: ChartProps) {
  return (
    <div style={{ height: `${height}px`, position: 'relative' }}>
      <Pie
        data={data}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: true,
              position: 'bottom' as const,
            },
          },
          ...options,
        }}
      />
    </div>
  );
}

export function DoughnutChart({ data, options, height = 300 }: ChartProps) {
  return (
    <div style={{ height: `${height}px`, position: 'relative' }}>
      <Doughnut
        data={data}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: true,
              position: 'bottom' as const,
            },
          },
          ...options,
        }}
      />
    </div>
  );
}
