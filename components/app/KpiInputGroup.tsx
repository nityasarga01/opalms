

import React, { useState } from 'react';
import Button from '../Button';
import TrashIcon from '../icons/TrashIcon';
import LightBulbIcon from '../icons/LightBulbIcon';
import { suggestKPIDescriptions } from '../../services/geminiService'; // Assuming this service function exists
import { SDG_GOALS } from './SdgGoals';

export interface KPI {
  id: string;
  name: string;
  description: string;
  unit: string;
  targetValue: string;
  targetDate: string;
  baselineValue: string; // As per comprehensive prompt
  sdgId?: number;
}

interface KpiInputGroupProps {
  kpi: KPI;
  index: number;
  onChange: (kpi: KPI) => void;
  onRemove: (id: string) => void;
  availableSdgIds: number[];
}

const KpiInputGroup: React.FC<KpiInputGroupProps> = ({ kpi, index, onChange, onRemove, availableSdgIds }) => {
  const [isSuggestingKpiDescription, setIsSuggestingKpiDescription] = useState(false);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const { name, value } = e.target;
      if (name === 'sdgId') {
        onChange({ ...kpi, sdgId: value ? parseInt(value, 10) : undefined });
      } else {
        onChange({ ...kpi, [name]: value });
      }
  };

  const handleSuggestKpiDescription = async () => {
    const trimmedKpiName = kpi.name.trim();
    if (!trimmedKpiName) {
        alert("Please enter a KPI name first to get a description suggestion.");
        return;
    }
    setIsSuggestingKpiDescription(true);
    try {
        const suggestion = await suggestKPIDescriptions(trimmedKpiName); // Using the service
        onChange({ ...kpi, description: suggestion });
    } catch (error) {
        console.error("Failed to suggest KPI description:", error);
        alert("Could not generate KPI description suggestion.");
    } finally {
        setIsSuggestingKpiDescription(false);
    }
  };

  return (
    <div className="p-4 mb-4 border border-gray-200 rounded-lg bg-gray-50 relative">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3">
        {/* KPI Name */}
        <div>
          <label htmlFor={`kpiName-${kpi.id}`} className="block text-xs font-medium text-gray-600 mb-0.5">
            KPI Name <span className="text-red-500">*</span>
          </label>
          <input
            id={`kpiName-${kpi.id}`}
            name="name"
            type="text"
            value={kpi.name}
            onChange={handleChange}
            required
            className="mt-1 block w-full px-2.5 py-1.5 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
            placeholder="e.g., # Beneficiaries Reached"
          />
        </div>

        {/* Unit */}
        <div>
          <label htmlFor={`kpiUnit-${kpi.id}`} className="block text-xs font-medium text-gray-600 mb-0.5">
            Unit <span className="text-red-500">*</span>
          </label>
          <input
            id={`kpiUnit-${kpi.id}`}
            name="unit"
            type="text"
            value={kpi.unit}
            onChange={handleChange}
            required
            className="mt-1 block w-full px-2.5 py-1.5 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
            placeholder="e.g., People, %, Items"
          />
        </div>

        {/* Description */}
        <div className="md:col-span-2">
           <div className="flex justify-between items-center mb-0.5">
                <label htmlFor={`kpiDescription-${kpi.id}`} className="block text-xs font-medium text-gray-600">
                    Description <span className="text-red-500">*</span>
                </label>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleSuggestKpiDescription}
                    disabled={isSuggestingKpiDescription || !kpi.name.trim()}
                    leftIcon={<LightBulbIcon className="w-3.5 h-3.5" />}
                    className="text-xs px-1 py-0.5"
                >
                    {isSuggestingKpiDescription ? 'Suggesting...' : 'AI Suggest'}
                </Button>
            </div>
          <textarea
            id={`kpiDescription-${kpi.id}`}
            name="description"
            value={kpi.description}
            onChange={handleChange}
            rows={2}
            required
            className="mt-1 block w-full px-2.5 py-1.5 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
            placeholder="Brief explanation of the KPI"
          />
        </div>
        
        {/* Baseline Value */}
        <div>
          <label htmlFor={`kpiBaselineValue-${kpi.id}`} className="block text-xs font-medium text-gray-600 mb-0.5">
            Baseline Value (Optional)
          </label>
          <input
            id={`kpiBaselineValue-${kpi.id}`}
            name="baselineValue"
            type="number"
            step="any"
            value={kpi.baselineValue}
            onChange={handleChange}
            className="mt-1 block w-full px-2.5 py-1.5 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
            placeholder="e.g., 0 or starting value"
          />
        </div>

        {/* Target Value */}
        <div>
          <label htmlFor={`kpiTargetValue-${kpi.id}`} className="block text-xs font-medium text-gray-600 mb-0.5">
            Target Value <span className="text-red-500">*</span>
          </label>
          <input
            id={`kpiTargetValue-${kpi.id}`}
            name="targetValue"
            type="number"
            step="any"
            value={kpi.targetValue}
            onChange={handleChange}
            required
            className="mt-1 block w-full px-2.5 py-1.5 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
            placeholder="e.g., 1000"
          />
        </div>

        {/* Target Date */}
        <div>
          <label htmlFor={`kpiTargetDate-${kpi.id}`} className="block text-xs font-medium text-gray-600 mb-0.5">
            Target Date (Optional)
          </label>
          <input
            id={`kpiTargetDate-${kpi.id}`}
            name="targetDate"
            type="date"
            value={kpi.targetDate}
            onChange={handleChange}
            className="mt-1 block w-full px-2.5 py-1.5 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
          />
        </div>
         {/* Link to SDG */}
        <div>
            <label htmlFor={`kpiSdgId-${kpi.id}`} className="block text-xs font-medium text-gray-600 mb-0.5">
                Link to SDG (Optional)
            </label>
            <select
                id={`kpiSdgId-${kpi.id}`}
                name="sdgId"
                value={kpi.sdgId || ''}
                onChange={handleChange}
                disabled={availableSdgIds.length === 0}
                className="mt-1 block w-full px-2.5 py-1.5 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500 sm:text-sm bg-white disabled:bg-slate-100"
            >
                <option value="">-- No specific SDG --</option>
                {availableSdgIds.map(id => {
                    const goal = SDG_GOALS.find(g => g.id === id);
                    return goal ? <option key={id} value={id}>SDG {id}: {goal.name}</option> : null;
                })}
            </select>
        </div>
      </div>
      { index > 0 && // Only show remove button if it's not the first KPI
        <button
            type="button"
            onClick={() => onRemove(kpi.id)}
            className="absolute top-2 right-2 p-1 text-red-500 hover:text-red-700 hover:bg-red-100 rounded-md"
            title="Remove KPI"
        >
            <TrashIcon className="w-4 h-4" />
        </button>
      }
    </div>
  );
};

export default KpiInputGroup;
