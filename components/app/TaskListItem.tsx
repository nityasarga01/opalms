
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { isBefore, format } from 'date-fns';
import { startOfToday } from 'date-fns/startOfToday';
import { parseISO } from 'date-fns/parseISO';
import { Task } from './ProjectFormModal';
import CheckIcon from '../icons/CheckIcon';
import CheckBadgeIcon from '../icons/CheckBadgeIcon';
import Avatar from './Avatar';
import { User } from '../../contexts/AuthContext';
import FlagIcon from '../icons/FlagIcon';
import EditIcon from '../icons/EditIcon';

interface TaskListItemProps {
  task: Task;
  onEditTask: (task: Task) => void;
  onToggleComplete: (taskId: string) => void;
  users: User[];
}

const priorityConfig = {
    Urgent: { color: 'text-red-600', label: 'Urgent' },
    High: { color: 'text-orange-500', label: 'High' },
    Medium: { color: 'text-yellow-500', label: 'Medium' },
    Low: { color: 'text-sky-500', label: 'Low' },
};

const TaskListItem: React.FC<TaskListItemProps> = ({ task, onEditTask, onToggleComplete, users }) => {
    const { title, dueDate, assigneeId, priority = 'Medium', status } = task;

    const assignee = React.useMemo(() => {
        if (!assigneeId) return null;
        return users.find(u => u.id === assigneeId) || null;
    }, [assigneeId, users]);
    
    const parsedDueDate = dueDate ? parseISO(dueDate) : null;
    const isValidDueDate = parsedDueDate && !isNaN(parsedDueDate.getTime());
    const isOverdue = status !== 'Done' && isValidDueDate && isBefore(parsedDueDate, startOfToday());
    const dueDateText = isValidDueDate ? format(parsedDueDate, 'dd MMM') : null;
    const dueDateColorClass = isOverdue ? 'text-red-600 font-semibold' : 'text-gray-500';

    const handleToggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        onToggleComplete(task.id);
    };

    return (
        <div 
            onClick={() => onEditTask(task)}
            className="flex items-center p-3 bg-white hover:bg-slate-50 border-b border-slate-100 last:border-b-0 cursor-pointer transition-colors"
        >
            <button
                onClick={handleToggle}
                className={`w-5 h-5 flex-shrink-0 rounded-full border-2 flex items-center justify-center transition-colors
                    ${status === 'Done' ? 'bg-green-500 border-green-500' : 'bg-white border-gray-400 hover:border-green-500'}`}
                aria-label={status === 'Done' ? "Mark task as not completed" : "Mark task as completed"}
            >
                {status === 'Done' && <CheckIcon className="w-4 h-4 text-white" />}
            </button>
            
            <div className="ml-4 flex-grow min-w-0">
                <p className={`font-medium text-gray-800 leading-snug truncate ${status === 'Done' ? 'line-through text-gray-400' : ''}`}>{title}</p>
            </div>

            <div className="ml-4 flex items-center space-x-4 text-sm flex-shrink-0">
                {priority && (
                    <div className="flex items-center" title={`Priority: ${priorityConfig[priority].label}`}>
                        <FlagIcon className={`w-4 h-4 ${priorityConfig[priority].color}`} />
                    </div>
                )}
                {dueDateText && (
                    <div className={`flex items-center ${dueDateColorClass}`} title={`Due on ${dueDate}`}>
                        <span className="text-xs">{dueDateText}</span>
                    </div>
                )}
                {assignee ? (
                    <Avatar 
                        name={assignee.fullName} 
                        imageUrl={assignee.avatarUrl} 
                        className="w-7 h-7 text-xs" 
                    />
                ) : (
                    <div className="w-7 h-7 rounded-full bg-slate-200 border-2 border-dashed"></div>
                )}
            </div>
             <button
                onClick={(e) => { e.stopPropagation(); onEditTask(task); }}
                className="ml-4 p-1 rounded-md text-gray-400 hover:bg-slate-200 hover:text-gray-700"
            >
                <EditIcon className="w-4 h-4"/>
            </button>
        </div>
    );
};

export default TaskListItem;
