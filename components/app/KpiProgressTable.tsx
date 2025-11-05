import React from 'react';
import { KPI } from './ProjectFormModal';

export interface KpiProgressDataItem extends KPI {
    achievedValue: number;
    progress: number;
    achievedInProject: number;
}


interface KpiProgressTableProps {
  kpiProgressData: KpiProgressDataItem[];
}

const KpiProgressTable: React.FC<KpiProgressTableProps> = ({ kpiProgressData }) => {
    
    if (kpiProgressData.length === 0) {
        return <p className="text-sm text-center text-gray-500 py-4">No KPIs defined for this project.</p>;
    }

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
                <thead className="bg-slate-50">
                    <tr>
                        <th className="px-4 py-2 text-left font-semibold text-slate-600 w-2/5">Key Performance Indicator</th>
                        <th className="px-4 py-2 text-left font-semibold text-slate-600">Baseline</th>
                        <th className="px-4 py-2 text-left font-semibold text-slate-600">Target</th>
                        <th className="px-4 py-2 text-left font-semibold text-slate-600">Achieved</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                    {kpiProgressData.map(kpi => (
                        <React.Fragment key={kpi.id}>
                            <tr className="hover:bg-slate-50 align-top">
                                <td className="px-4 py-3 font-medium text-gray-800">{kpi.name}</td>
                                <td className="px-4 py-3 text-gray-600">{parseFloat(kpi.baselineValue || '0').toLocaleString()} {kpi.unit}</td>
                                <td className="px-4 py-3 text-gray-600">{parseFloat(kpi.targetValue).toLocaleString()} {kpi.unit}</td>
                                <td className="px-4 py-3 font-bold text-gray-800">{kpi.achievedValue.toLocaleString()} {kpi.unit}</td>
                            </tr>
                            <tr className="hover:bg-slate-50">
                                <td colSpan={4} className="px-4 pb-3 pt-0">
                                     <div className="flex items-center gap-2" title={`Baseline: ${kpi.baselineValue || '0'}, In-Project: ${kpi.achievedInProject}, Total: ${kpi.achievedValue} / ${kpi.targetValue}`}>
                                        <div className="w-full bg-slate-200 rounded-full h-2.5">
                                            <div className="bg-sky-600 h-2.5 rounded-full" style={{ width: `${kpi.progress}%` }}></div>
                                        </div>
                                        <span className="font-medium text-slate-600 w-12 text-right">{kpi.progress.toFixed(0)}%</span>
                                    </div>
                                </td>
                            </tr>
                        </React.Fragment>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default KpiProgressTable;