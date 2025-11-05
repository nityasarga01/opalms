
import React from 'react';
import { Subtask } from './ProjectFormModal';
import TrashIcon from '../icons/TrashIcon';
import CheckIcon from '../icons/CheckIcon';

interface SubtaskItemProps {
  subtask: Subtask;
  onChange: (subtask: Subtask) => void;
  onRemove: (id: string) => void;
}

const SubtaskItem: React.FC<SubtaskItemProps> = ({ subtask, onChange, onRemove }) => {
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...subtask, title: e.target.value });
  };

  const toggleCompletion = () => {
    onChange({ ...subtask, isCompleted: !subtask.isCompleted });
  };

  return (
    <div className="flex items-center space-x-2">
      <button
        type="button"
        onClick={toggleCompletion}
        className={`w-5 h-5 flex-shrink-0 rounded border-2 flex items-center justify-center transition-colors
            ${subtask.isCompleted ? 'bg-sky-600 border-sky-600' : 'bg-white border-gray-400 hover:border-sky-500'}`}
        aria-label={subtask.isCompleted ? "Mark subtask as not completed" : "Mark subtask as completed"}
      >
        {subtask.isCompleted && <CheckIcon className="w-4 h-4 text-white" />}
      </button>
      <input
        type="text"
        value={subtask.title}
        onChange={handleTitleChange}
        placeholder="Enter sub-task title..."
        className={`flex-grow px-2 py-1 border-b-2 text-sm focus:outline-none transition-all
            ${subtask.isCompleted ? 'text-gray-400 line-through border-transparent' : 'text-gray-800 border-gray-200 focus:border-sky-500'}`}
      />
      <button
        type="button"
        onClick={() => onRemove(subtask.id)}
        className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-100 rounded-md transition-colors"
        title="Remove sub-task"
      >
        <TrashIcon className="w-4 h-4" />
      </button>
    </div>
  );
};

export default SubtaskItem;
