
import React from 'react';

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  description?: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, description }) => {
  return (
    <div className="bg-white p-5 rounded-lg shadow-sm flex items-center space-x-4 border border-slate-200 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
      <div className="bg-slate-100 p-3 rounded-full">
          {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
        {description && <p className="text-xs text-gray-500 mt-1">{description}</p>}
      </div>
    </div>
  );
};

export default StatCard;
