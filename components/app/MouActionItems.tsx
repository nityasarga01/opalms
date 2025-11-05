import React from 'react';
import { MOU, MouActionItem } from './ProjectFormModal';
import { User } from '../../contexts/AuthContext';
import Avatar from './Avatar';
import Button from '../Button';
import PlusIcon from '../icons/PlusIcon';
import CheckIcon from '../icons/CheckIcon';
import EditIcon from '../icons/EditIcon';
import { format } from 'date-fns';

interface MouActionItemsProps {
    mou: MOU;
    allUsers: User[];
    onAdd: () => void;
    onEdit: (item: MouActionItem) => void;
    onStatusChange: (itemId: string, newStatus: 'Pending' | 'Completed') => void;
}

const MouActionItems: React.FC<MouActionItemsProps> = ({ mou, allUsers, onAdd, onEdit, onStatusChange }) => {
    
    const actionItems = mou.actionItems || [];
    
    return (
        <div>
            <div className="flex justify-between items-center mb-3">
                <h3 className="font-semibold text-gray-700">Action Items</h3>
                <Button variant="outline" size="sm" onClick={onAdd} leftIcon={<PlusIcon className="w-4 h-4"/>}>Add Item</Button>
            </div>
            <div className="space-y-3 p-3 bg-slate-50 border rounded-md max-h-80 overflow-y-auto">
                {actionItems.length === 0 ? (
                    <p className="text-center text-sm text-gray-500 py-4">No action items defined for this MOU.</p>
                ) : (
                    actionItems.map(item => {
                        const assignee = allUsers.find(u => u.id === item.assigneeId);
                        const isCompleted = item.status === 'Completed';

                        return (
                            <div key={item.id} className={`p-3 rounded-lg flex items-start space-x-3 transition-colors ${isCompleted ? 'bg-green-50' : 'bg-white'}`}>
                                <button
                                    onClick={() => onStatusChange(item.id, isCompleted ? 'Pending' : 'Completed')}
                                    className={`w-5 h-5 flex-shrink-0 mt-0.5 rounded-full border-2 flex items-center justify-center transition ${isCompleted ? 'bg-green-500 border-green-500' : 'border-gray-400 hover:border-sky-500'}`}
                                >
                                    {isCompleted && <CheckIcon className="w-4 h-4 text-white" />}
                                </button>
                                <div className="flex-grow">
                                    <p className={`text-sm text-gray-800 ${isCompleted ? 'line-through text-gray-500' : ''}`}>{item.text}</p>
                                    <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                                        {assignee && (
                                            <div className="flex items-center space-x-1">
                                                <Avatar name={assignee.fullName} imageUrl={assignee.avatarUrl} className="w-4 h-4" />
                                                <span>{assignee.fullName}</span>
                                            </div>
                                        )}
                                        {item.dueDate && <span>Due: {format(new Date(item.dueDate), 'dd MMM yyyy')}</span>}
                                    </div>
                                </div>
                                {!isCompleted && (
                                    <button onClick={() => onEdit(item)} className="p-1 text-gray-400 hover:text-sky-600 rounded-md"><EditIcon className="w-4 h-4" /></button>
                                )}
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default MouActionItems;
