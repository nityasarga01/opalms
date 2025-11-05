import React from 'react';
import { LogFrameIndicator, KPI } from './ProjectFormModal';
import TrashIcon from '../icons/TrashIcon';
import MultiSelectCheckboxList from './MultiSelectCheckboxList';

interface LogFrameIndicatorEditorProps {
    indicator: LogFrameIndicator;
    projectKpis: KPI[];
    onUpdate: (indicator: LogFrameIndicator) => void;
    onRemove: () => void;
}

const LogFrameIndicatorEditor: React.FC<LogFrameIndicatorEditorProps> = ({ indicator, projectKpis, onUpdate, onRemove }) => {
    
    const kpiItems = projectKpis.map(kpi => ({ id: kpi.id, name: `${kpi.name} (${kpi.unit})` }));
    
    const handleFieldChange = (field: keyof LogFrameIndicator, value: any) => {
        onUpdate({ ...indicator, [field]: value });
    };

    return (
        <div className="p-3 bg-white border border-slate-200 rounded-md space-y-2">
            <div className="flex items-start justify-between">
                <textarea
                    value={indicator.text}
                    onChange={e => handleFieldChange('text', e.target.value)}
                    placeholder="Indicator description..."
                    rows={2}
                    className="w-full p-1 text-sm rounded-md focus:ring-1 focus:ring-sky-400 focus:outline-none"
                />
                <button onClick={onRemove} className="p-1 text-red-400 hover:bg-red-100 rounded-md flex-shrink-0"><TrashIcon className="w-4 h-4"/></button>
            </div>
             <div className="space-y-1">
                <label className="text-xs font-medium text-gray-500">Means of Verification:</label>
                <input
                    type="text"
                    value={indicator.meansOfVerification}
                    onChange={e => handleFieldChange('meansOfVerification', e.target.value)}
                    placeholder="e.g., Survey reports, attendance sheets"
                    className="w-full p-1 text-sm border-t-0 border-x-0 border-b-2 border-slate-200 focus:border-sky-400 focus:ring-0 focus:outline-none"
                />
            </div>
             <div className="space-y-1">
                <label className="text-xs font-medium text-gray-500">Link Project KPIs:</label>
                 <MultiSelectCheckboxList 
                    items={kpiItems}
                    selectedIds={indicator.linkedKpiIds || []}
                    onSelectionChange={(ids) => handleFieldChange('linkedKpiIds', ids)}
                    placeholder="Select KPIs..."
                 />
            </div>
        </div>
    );
};

export default LogFrameIndicatorEditor;
