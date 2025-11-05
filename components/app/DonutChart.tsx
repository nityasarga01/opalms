
import React from 'react';

interface DonutChartProps {
  title: string;
  data: { [key: string]: number };
}

const DonutChart: React.FC<DonutChartProps> = ({ title, data }) => {
  const statusColors: { [key: string]: string } = {
    // Project statuses
    'Ongoing': '#16a34a', // green-600
    'Completed': '#3b82f6', // blue-500
    'Planning': '#f59e0b', // amber-500
    // Task statuses
    'To Do': '#3b82f6',
    'In Progress': '#f59e0b',
    'Done': '#16a34a',
    // Org Statuses
    'Approved': '#16a34a',
    'Pending': '#f59e0b',
    'Rejected': '#ef4444',
     // Plan Types
    'Free': '#64748b',
    'Starter': '#3b82f6',
    'Professional': '#8b5cf6'
  };
  const defaultColors = ['#ef4444', '#84cc16', '#22d3ee', '#a855f7'];

  const total = Object.values(data).reduce((sum, value) => sum + value, 0);
  const dataLabel = title.toLowerCase().includes('task') ? 'Tasks' : title.toLowerCase().includes('organization') ? 'Orgs' : 'Items';

  let cumulativePercent = 0;
  const segments = Object.entries(data).map(([key, value], index) => {
    const percent = total > 0 ? (value / total) * 100 : 0;
    const dashArray = `${percent} ${100 - percent}`;
    const dashOffset = -cumulativePercent;
    cumulativePercent += percent;
    return {
      key,
      value,
      percent,
      dashArray,
      dashOffset,
      color: statusColors[key] || defaultColors[index % defaultColors.length],
    };
  });
  
  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 h-full flex flex-col">
      <h3 className="text-lg font-semibold text-gray-700 mb-2">{title}</h3>
      <div className="flex-grow flex items-center justify-center space-x-4">
        <div className="relative w-36 h-36">
           <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#e5e7eb" strokeWidth="3.2"></circle>
            {segments.map(segment => (
                 <circle
                    key={segment.key}
                    cx="18"
                    cy="18"
                    r="15.915"
                    fill="transparent"
                    stroke={segment.color}
                    strokeWidth="3.2"
                    strokeDasharray={segment.dashArray}
                    strokeDashoffset={segment.dashOffset}
                  ></circle>
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
             <span className="text-2xl font-bold text-gray-800">{total}</span>
             <span className="text-xs text-gray-500">{dataLabel}</span>
          </div>
        </div>
        <ul className="space-y-2 text-sm">
           {segments.map(segment => (
              <li key={segment.key} className="flex items-center">
                  <span className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: segment.color }}></span>
                  <span>{segment.key}: <strong>{segment.value}</strong></span>
              </li>
            ))}
        </ul>
      </div>
    </div>
  );
};


export default DonutChart;
