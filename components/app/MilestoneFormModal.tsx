import React, { useState, useEffect } from 'react';
import { Milestone, Task } from './ProjectFormModal';
import Button from '../Button';
import CloseIcon from '../icons/CloseIcon';
import MultiSelectCheckboxList from './MultiSelectCheckboxList';

interface MilestoneFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (milestone: Omit<Milestone, 'id' | 'status'> | Milestone) => void;
  milestoneData: Milestone | null;
  projectTasks: Task[];
}

const MilestoneFormModal: React.FC<MilestoneFormModalProps> = ({ isOpen, onClose, onSave, milestoneData, projectTasks }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [linkedTaskIds, setLinkedTaskIds] = useState<string[]>([]);

    useEffect(() => {
        if (milestoneData) {
            setTitle(milestoneData.title);
            setDescription(milestoneData.description);
            setDueDate(milestoneData.dueDate);
            setLinkedTaskIds(milestoneData.linkedTaskIds || []);
        } else {
            setTitle('');
            setDescription('');
            setDueDate('');
            setLinkedTaskIds([]);
        }
    }, [milestoneData, isOpen]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !dueDate) {
            alert('Title and Due Date are required.');
            return;
        }

        const dataToSave = { title, description, dueDate, linkedTaskIds };

        if (milestoneData) {
            onSave({ ...milestoneData, ...dataToSave });
        } else {
            onSave({ ...dataToSave, status: 'Upcoming' });
        }
    };

    if (!isOpen) return null;
    
    const taskItems = projectTasks.map(t => ({ id: t.id, name: t.title }));

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-[70]">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg">
                <div className="flex justify-between items-center p-4 border-b">
                    <h2 className="text-xl font-bold text-gray-800">{milestoneData ? 'Edit Milestone' : 'New Milestone'}</h2>
                    <button onClick={onClose} className="p-1 rounded-md hover:bg-slate-200">
                        <CloseIcon className="w-6 h-6 text-gray-600" />
                    </button>
                </div>
                <form id="milestone-form" onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label htmlFor="milestone-title" className="block text-sm font-medium text-gray-700 mb-1">Title <span className="text-red-500">*</span></label>
                        <input id="milestone-title" type="text" value={title} onChange={e => setTitle(e.target.value)} required className="w-full p-2 border border-gray-300 rounded-md"/>
                    </div>
                     <div>
                        <label htmlFor="milestone-desc" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea id="milestone-desc" value={description} onChange={e => setDescription(e.target.value)} rows={3} className="w-full p-2 border border-gray-300 rounded-md"/>
                    </div>
                    <div>
                        <label htmlFor="milestone-due" className="block text-sm font-medium text-gray-700 mb-1">Due Date <span className="text-red-500">*</span></label>
                        <input id="milestone-due" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} required className="w-full p-2 border border-gray-300 rounded-md"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Link Tasks (Optional)</label>
                        <p className="text-xs text-gray-500 mb-2">Linking tasks will automatically track milestone progress.</p>
                        <MultiSelectCheckboxList
                            items={taskItems}
                            selectedIds={linkedTaskIds}
                            onSelectionChange={setLinkedTaskIds}
                            placeholder="Select tasks related to this milestone..."
                        />
                    </div>
                </form>
                <div className="p-4 bg-slate-50 flex justify-end space-x-3">
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="secondary" form="milestone-form">{milestoneData ? 'Save Changes' : 'Add Milestone'}</Button>
                </div>
            </div>
        </div>
    );
};

export default MilestoneFormModal;
