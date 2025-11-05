import React, { useMemo } from 'react';
import CategoryIcon from '../icons/CategoryIcon';

interface ImpactByCategoryChartProps {
  data: Record<string, number>;
}

const COLORS = ['bg-sky-500', 'bg-blue-500', 'bg-indigo-500', 'bg-purple-500', 'bg-pink-500', 'bg-teal-500'];

const ImpactByCategoryChart: React.FC<ImpactByCategoryChartProps> = ({ data }) => {
    
    const chartData = useMemo(() => {
        return Object.entries(data)
            .map(([label, value]) => ({ label, value }))
            .sort((a, b) => b.value - a.value);
    }, [data]);

    const maxValue = Math.max(...chartData.map(d => d.value), 1);

    if (chartData.length === 0) {
        return (
             <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 h-full flex flex-col items-center justify-center text-center">
                <CategoryIcon className="w-12 h-12 text-gray-300 mb-3" />
                <h3 className="font-semibold text-gray-700">Impact by Category</h3>
                <p className="text-sm text-gray-500">No beneficiary data to display.</p>
            </div>
        )
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <h3 className="text-xl font-semibold text-gray-700 mb-4 flex items-center">
                <CategoryIcon className="w-6 h-6 mr-2 text-gray-400" />
                Impact by Category
            </h3>
            <div className="space-y-4">
                {chartData.map((item, index) => (
                    <div key={item.label} className="grid grid-cols-5 gap-2 items-center text-sm">
                        <div className="col-span-2 font-medium text-gray-600 truncate" title={item.label}>{item.label}</div>
                        <div className="col-span-3">
                            <div className="flex items-center">
                                <div className="w-full bg-slate-100 rounded-full h-5">
                                    <div
                                        className={`${COLORS[index % COLORS.length]} h-5 rounded-full flex items-center justify-end px-2 text-white text-xs font-bold`}
                                        style={{ width: `${(item.value / maxValue) * 100}%` }}
                                    >
                                       {item.value.toLocaleString()}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <p className="text-xs text-center text-gray-500 mt-2">
                Showing total beneficiaries reached per project category.
            </p>
        </div>
    );
};

export default ImpactByCategoryChart;
