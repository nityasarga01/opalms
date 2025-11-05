
import React from 'react';

interface BarData {
    label: string;
    value: number;
    color?: string;
}

interface HorizontalBarChartProps {
  data: BarData[];
  title: string;
  currencySymbol?: string;
}

const COLORS = ['bg-sky-500', 'bg-blue-500', 'bg-indigo-500', 'bg-purple-500', 'bg-pink-500'];

const HorizontalBarChart: React.FC<HorizontalBarChartProps> = ({ data, title, currencySymbol = '$' }) => {
    const maxValue = Math.max(...data.map(d => d.value), 1);

    return (
        <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200 h-full">
            <h3 className="text-xl font-semibold text-gray-700 mb-4">{title}</h3>
            <div className="space-y-4">
                {data.map((item, index) => (
                    <div key={item.label} className="grid grid-cols-5 gap-2 items-center text-sm">
                        <div className="col-span-2 font-medium text-gray-600 truncate" title={item.label}>{item.label}</div>
                        <div className="col-span-3">
                            <div className="flex items-center">
                                <div className="w-full bg-slate-100 rounded-full h-5">
                                    <div
                                        className={`${item.color || COLORS[index % COLORS.length]} h-5 rounded-full flex items-center justify-end px-2 text-white text-xs font-bold`}
                                        style={{ width: `${(item.value / maxValue) * 100}%` }}
                                    >
                                       {currencySymbol}{item.value.toLocaleString()}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
                {data.length === 0 && <p className="text-center text-gray-500 py-8">No data to display.</p>}
            </div>
        </div>
    );
};

export default HorizontalBarChart;
