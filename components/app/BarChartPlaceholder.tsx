
import React from 'react';

interface BarChartPlaceholderProps {
  title: string;
  data: {
    budget: number;
    spent: number;
  };
  currency: string;
}

const BarChartPlaceholder: React.FC<BarChartPlaceholderProps> = ({ title, data, currency }) => {
    const { budget, spent } = data;
    const utilization = budget > 0 ? (spent / budget) * 100 : 0;
  
    return (
        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 h-full flex flex-col">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">{title}</h3>
            <div className="flex-grow flex flex-col justify-end space-y-2">
                <div className="space-y-1">
                    <div className="flex justify-between items-baseline text-sm">
                        <span className="font-medium text-gray-600">Spent</span>
                        <span className="font-bold text-blue-600">{currency} {spent.toLocaleString()}</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-4">
                        <div className="bg-blue-500 h-4 rounded-full" style={{ width: `${Math.min(utilization, 100)}%` }} title={`Spent: ${utilization.toFixed(1)}%`}></div>
                    </div>
                </div>
                <div className="space-y-1">
                     <div className="flex justify-between items-baseline text-sm">
                        <span className="font-medium text-gray-600">Total Budget</span>
                        <span className="font-bold text-gray-800">{currency} {budget.toLocaleString()}</span>
                    </div>
                    <div className="w-full bg-slate-300 rounded-full h-4" title="Total Budget: 100%">
                         <div className="bg-slate-400 h-4 rounded-full" style={{ width: '100%' }}></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BarChartPlaceholder;
