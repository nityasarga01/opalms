
import React from 'react';
import { MOUDDeliverable } from './ProjectFormModal';
import TrashIcon from '../icons/TrashIcon';

interface DeliverableInputProps {
  deliverable: MOUDDeliverable;
  onChange: (id: string, newDeliverable: Partial<MOUDDeliverable>) => void;
  onRemove: (id: string) => void;
}

const DeliverableInput: React.FC<DeliverableInputProps> = ({ deliverable, onChange, onRemove }) => {
  return (
    <div className="flex items-start space-x-2 p-2 bg-slate-50 rounded-md border border-slate-200">
      <div className="flex-grow space-y-2">
        <input
          type="text"
          value={deliverable.title}
          onChange={(e) => onChange(deliverable.id, { title: e.target.value })}
          placeholder="Deliverable Title"
          className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
          required
        />
        <textarea
          value={deliverable.description}
          onChange={(e) => onChange(deliverable.id, { description: e.target.value })}
          placeholder="Brief description of the deliverable"
          rows={2}
          className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
          required
        />
      </div>
      <button
        type="button"
        onClick={() => onRemove(deliverable.id)}
        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-100 rounded-md transition-colors flex-shrink-0 mt-1"
        title="Remove Deliverable"
      >
        <TrashIcon className="w-5 h-5" />
      </button>
    </div>
  );
};

export default DeliverableInput;
