import React from 'react';

interface DataSet {
    label: string;
    values: number[];
    color: string; // e.g., '#0ea5e9'
    isDashed?: boolean;
}

interface LineChartProps {
  data: {
    labels: string[];
    datasets: DataSet[];
  };
  title: string;
  currencySymbol?: string;
}

const LineChart: React.FC<LineChartProps> = ({ data, title, currencySymbol = '$' }) => {
    const allValues = data.datasets.flatMap(ds => ds.values);
    const maxValue = Math.max(...allValues, 1); // Avoid division by zero
    const labelWidth = 50; // pixels per label
    const minChartWidth = data.labels.length * labelWidth;

    return (
        <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200 h-full flex flex-col">
            <h3 className="text-xl font-semibold text-gray-700 mb-2">{title}</h3>
            <div className="flex items-center space-x-4 text-xs mb-4">
                {data.datasets.map(ds => (
                    <div key={ds.label} className="flex items-center">
                        <span className="w-3 h-0.5 rounded-full mr-1.5" style={{backgroundColor: ds.color}}></span>
                        {ds.label}
                    </div>
                ))}
            </div>
            <div className="flex-grow overflow-x-auto pb-8">
                <div className="relative h-full" style={{ minWidth: `${minChartWidth}px` }}>
                    <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
                        {/* Grid lines */}
                        {[0, 25, 50, 75, 100].map(y => (
                             <line key={y} x1="0" y1={y} x2="100" y2={y} stroke="#e5e7eb" strokeWidth="0.5"/>
                        ))}
                        
                        {/* Data lines */}
                        {data.datasets.map(ds => {
                            if (ds.values.length < 2) return null;
                            const points = ds.values.map(
                                (value, index) => `${(index / (ds.values.length - 1)) * 100},${100 - (value / maxValue) * 95}` // 95 to give some top padding
                            ).join(' ');
                            return (
                                <polyline
                                    key={ds.label}
                                    fill="none"
                                    stroke={ds.color}
                                    strokeWidth="2"
                                    strokeDasharray={ds.isDashed ? "4 2" : undefined}
                                    points={points}
                                />
                            );
                        })}
                    </svg>
                    <div className="absolute top-0 left-0 -translate-y-full text-xs text-gray-500">{currencySymbol}{maxValue.toLocaleString()}</div>
                    <div className="absolute bottom-0 left-0 translate-y-full text-xs text-gray-500">{currencySymbol}0</div>

                    {/* X-Axis Labels */}
                    <div className="absolute bottom-0 left-0 right-0 flex -mb-6">
                        {data.labels.map((label, index) => {
                            if (data.labels.length < 2) return (
                                <span key={index} className="absolute text-xs text-gray-500" style={{ left: '50%', transform: 'translateX(-50%)' }}>{label}</span>
                            );
                            
                            return (
                                <span 
                                    key={index}
                                    className="absolute text-xs text-gray-500"
                                    style={{
                                        left: `${(index / (data.labels.length - 1)) * 100}%`,
                                        transform: 'translateX(-50%)',
                                    }}
                                >
                                    {label}
                                </span>
                            )
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};
export default LineChart;