
import React from 'react';

interface PlaceholderChartProps {
    title: string;
}

const PlaceholderChart: React.FC<PlaceholderChartProps> = ({title}) => (
    <div className="bg-white p-4 rounded-lg shadow-sm flex items-center justify-center h-full text-gray-400 border border-dashed border-gray-300">
        <p className="text-sm">{title}</p>
    </div>
);

export default PlaceholderChart;
