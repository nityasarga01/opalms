
import React from 'react';
import { SDG_GOALS } from './SdgGoals';
import CheckIcon from '../icons/CheckIcon';

interface SdgSelectorProps {
  selectedIds: number[];
  onSelectionChange: (ids: number[]) => void;
}

const SdgSelector: React.FC<SdgSelectorProps> = ({ selectedIds, onSelectionChange }) => {

  const handleToggle = (id: number) => {
    const isSelected = selectedIds.includes(id);
    if (isSelected) {
      onSelectionChange(selectedIds.filter(selectedId => selectedId !== id));
    } else {
      onSelectionChange([...selectedIds, id]);
    }
  };

  return (
    <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-9 gap-2 p-2 border rounded-md bg-slate-50">
      {SDG_GOALS.map(goal => {
        const isSelected = selectedIds.includes(goal.id);
        return (
          <button
            type="button"
            key={goal.id}
            onClick={() => handleToggle(goal.id)}
            className={`p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-all duration-150 ease-in-out relative ${
              isSelected ? 'ring-2 ring-offset-1 ring-blue-500' : 'hover:opacity-80'
            }`}
            style={{ backgroundColor: goal.color }}
            title={`SDG ${goal.id}: ${goal.name}`}
          >
            <div className="aspect-square w-full">
              {/* This div maintains the square shape */}
            </div>
            {isSelected && (
              <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center rounded-md">
                <CheckIcon className="w-1/2 h-1/2 text-white" />
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default SdgSelector;
