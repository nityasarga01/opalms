import React, { useState, useEffect } from 'react';
import { MouActionItem } from './ProjectFormModal';
import { User } from '../../contexts/AuthContext';
import Button from '../Button';
import CloseIcon from '../icons/CloseIcon';

interface MouActionItemModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (item: Omit<MouActionItem, 'id'> | MouActionItem) => void;
    itemData: MouActionItem | null;
    users: User[];
}

const MouActionItemModal: React.FC<MouActionItemModalProps> = ({ isOpen, onClose, onSave, itemData, users }) => {
    const [text, setText] = useState('');
    const [assigneeId, setAssigneeId] = useState<string | undefined>(undefined);
    const [dueDate, setDueDate] = useState('');

    useEffect(() => {
        if (itemData) {
            setText(itemData.text);
            setAssigneeId(itemData.assigneeId);
            setDueDate(itemData.dueDate || '');
        } else {
            setText('');
            setAssigneeId(undefined);
            setDueDate('');
        }
    }, [itemData, isOpen]);
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!text.trim()) {
            alert('Action item description is required.');
            return;
        }

        const dataToSave = { text, assigneeId, dueDate };

        if (itemData) {
            onSave({ ...itemData, ...dataToSave });
        } else {
            onSave({ ...dataToSave, status: 'Pending' } as Omit<MouActionItem, 'id'>);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-[70]">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg">
                <div className="flex justify-between items-center p-4 border-b">
                    <h2 className="text-xl font-bold text-gray-800">{itemData ? 'Edit Action Item' : 'New Action Item'}</h2>
                    <button onClick={onClose} className="p-1 rounded-md hover:bg-slate-200">
                        <CloseIcon className="w-6 h-6 text-gray-600" />
                    </button>
                </div>
                <form id="action-item-form" onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label htmlFor="action-text" className="block text-sm font-medium text-gray-700 mb-1">Description <span className="text-red-500">*</span></label>
                        <textarea
                            id="action-text"
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            rows={3}
                            required
                            className="w-full p-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-sky-500"
                        />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="action-assignee" className="block text-sm font-medium text-gray-700 mb-1">Assignee (Optional)</label>
                            <select
                                id="action-assignee"
                                value={assigneeId || ''}
                                onChange={e => setAssigneeId(e.target.value || undefined)}
                                className="w-full p-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-sky-500 bg-white"
                            >
                                <option value="">-- Unassigned --</option>
                                {users.map(u => <option key={u.id} value={u.id}>{u.fullName}</option>)}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="action-due" className="block text-sm font-medium text-gray-700 mb-1">Due Date (Optional)</label>
                            <input
                                id="action-due"
                                type="date"
                                value={dueDate}
                                onChange={e => setDueDate(e.target.value)}
                                className="w-full p-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-sky-500"
                            />
                        </div>
                    </div>
                </form>
                <div className="p-4 bg-slate-50 flex justify-end space-x-3">
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="secondary" form="action-item-form">{itemData ? 'Save Changes' : 'Add Item'}</Button>
                </div>
            </div>
        </div>
    );
};

export default MouActionItemModal;
