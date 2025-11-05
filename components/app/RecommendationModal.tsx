

import React, { useState } from 'react';
import { Recommendation } from './ProjectFormModal';
import Button from '../Button';
import CloseIcon from '../icons/CloseIcon';

interface RecommendationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (recommendation: Omit<Recommendation, 'id'>) => void;
}

const RecommendationModal: React.FC<RecommendationModalProps> = ({ isOpen, onClose, onSave }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      alert("Recommendation text cannot be empty.");
      return;
    }
    onSave({ text });
    setText(''); // Reset for next time
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-[70]">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold text-gray-800">Add Recommendation</h2>
          <button onClick={onClose} className="p-1 rounded-md hover:bg-slate-200">
            <CloseIcon className="w-6 h-6 text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit} id="recommendation-form" className="p-6 space-y-4">
          <div>
            <label htmlFor="recommendationText" className="block text-sm font-medium text-gray-700 mb-1">Recommendation <span className="text-red-500">*</span></label>
            <textarea
              id="recommendationText"
              value={text}
              onChange={e => setText(e.target.value)}
              rows={5}
              required
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-sky-500"
              placeholder="e.g., Increase frequency of training sessions for higher engagement."
            />
          </div>
        </form>
        <div className="p-4 bg-slate-50 flex justify-end space-x-3">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="secondary" form="recommendation-form">Save Recommendation</Button>
        </div>
      </div>
    </div>
  );
};

export default RecommendationModal;
