
import React, { useState } from 'react';
import { ProjectUpdate } from './ProjectFormModal';
import Button from '../Button';
import CloseIcon from '../icons/CloseIcon';

interface ProjectUpdateFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (updateData: Omit<ProjectUpdate, 'id' | 'authorId' | 'createdAt'>) => void;
}

const ProjectUpdateFormModal: React.FC<ProjectUpdateFormModalProps> = ({ isOpen, onClose, onSave }) => {
  const [mood, setMood] = useState<'On Track' | 'At Risk' | 'Off Track'>('On Track');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) {
      alert("Title and summary are required.");
      return;
    }
    onSave({ mood, title, summary });
    // Reset form for next use
    setMood('On Track');
    setTitle('');
    setSummary('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-[70]">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-xl">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold text-gray-800">Post Project Update</h2>
          <button onClick={onClose} className="p-1 rounded-md hover:bg-slate-200">
            <CloseIcon className="w-6 h-6 text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit} id="project-update-form" className="p-6 space-y-4">
          <div>
            <label htmlFor="mood" className="block text-sm font-medium text-gray-700 mb-1">Status / Mood</label>
            <select
              id="mood"
              value={mood}
              onChange={e => setMood(e.target.value as any)}
              className="w-full p-2.5 border border-gray-300 rounded-md focus:ring-1 focus:ring-sky-500 bg-white sm:text-sm"
            >
              <option value="On Track">On Track</option>
              <option value="At Risk">At Risk</option>
              <option value="Off Track">Off Track</option>
            </select>
          </div>
          <div>
            <label htmlFor="update-title" className="block text-sm font-medium text-gray-700 mb-1">Update Title <span className="text-red-500">*</span></label>
            <input
              id="update-title"
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
              placeholder="e.g., Q2 Milestones Achieved"
              className="w-full p-2.5 border border-gray-300 rounded-md focus:ring-1 focus:ring-sky-500 sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="summary" className="block text-sm font-medium text-gray-700 mb-1">Summary <span className="text-red-500">*</span></label>
            <textarea
              id="summary"
              value={summary}
              onChange={e => setSummary(e.target.value)}
              rows={5}
              required
              placeholder="Provide a brief summary of the progress, any challenges, and next steps."
              className="w-full p-2.5 border border-gray-300 rounded-md focus:ring-1 focus:ring-sky-500 sm:text-sm"
            />
          </div>
        </form>
        <div className="p-4 bg-slate-50 flex justify-end space-x-3">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="secondary" form="project-update-form">Post Update</Button>
        </div>
      </div>
    </div>
  );
};

export default ProjectUpdateFormModal;
