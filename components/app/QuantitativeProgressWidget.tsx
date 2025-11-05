import React from 'react';
import ProgressCircle from './ProgressCircle';
import KpiProgressIcon from '../icons/KpiProgressIcon';
import ClipboardDocumentCheckIcon from '../icons/ClipboardDocumentCheckIcon';

interface QuantitativeProgressWidgetProps {
    kpiProgress: number;
    taskCompletion: number;
}

const QuantitativeProgressWidget: React.FC<QuantitativeProgressWidgetProps> = ({ kpiProgress, taskCompletion }) => {
    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <h3 className="text-xl font-semibold text-gray-700 mb-6">Quantitative Progress</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-center">
                <div className="flex flex-col items-center">
                    <KpiProgressIcon className="w-8 h-8 text-yellow-500 mb-2" />
                    <ProgressCircle progress={kpiProgress} color="text-yellow-500" label="Avg. KPI Progress" />
                </div>
                 <div className="flex flex-col items-center">
                    <ClipboardDocumentCheckIcon className="w-8 h-8 text-purple-500 mb-2" />
                    <ProgressCircle progress={taskCompletion} color="text-purple-500" label="Task Completion" />
                </div>
            </div>
        </div>
    );
};

export default QuantitativeProgressWidget;