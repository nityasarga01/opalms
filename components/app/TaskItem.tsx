import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow, isBefore } from 'date-fns';
import { startOfToday } from 'date-fns/startOfToday';
import { parseISO } from 'date-fns/parseISO';
import { Task } from './ProjectFormModal';
import CheckIcon from '../icons/CheckIcon';
import CheckBadgeIcon from '../icons/CheckBadgeIcon';

interface TaskItemProps {
    task: Task & { projectName: string; projectId: string };
    onToggleComplete: () => void;
}

const TaskItem: React.FC<TaskItemProps> = ({ task, onToggleComplete }) => {
    const [isCompleted, setIsCompleted] = useState(false);

    const handleToggle = () => {
        setIsCompleted(true);
        // Add a delay to show the checkmark animation before the item disappears
        setTimeout(() => {
            onToggleComplete();
        }, 500);
    };

    const dueDateText = task.dueDate 
        ? formatDistanceToNow(parseISO(task.dueDate), { addSuffix: true })
        : 'No due date';
    
    const dueDateClass = task.dueDate && isBefore(parseISO(task.dueDate), startOfToday()) ? 'text-red-500' : 'text-gray-500';

    if (isCompleted) {
        return (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg flex items-center justify-center space-x-2 transition-all duration-300">
                <CheckBadgeIcon className="w-6 h-6 text-green-500" />
                <span className="font-medium text-green-700">Completed!</span>
            </div>
        );
    }

    return (
        <div className="p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors group">
            <div className="flex items-start space-x-3">
                <button
                    onClick={handleToggle}
                    className="w-5 h-5 flex-shrink-0 mt-0.5 rounded-full border-2 border-gray-300 group-hover:border-sky-400 flex items-center justify-center transition"
                    aria-label={`Mark "${task.title}" as complete`}
                />
                <div className="flex-grow">
                    <p className="font-medium text-sm text-gray-800">{task.title}</p>
                    <div className="flex items-center justify-between text-xs mt-1">
                        <Link 
                            to={`/app/projects/${task.projectId}`} 
                            className="text-sky-600 hover:underline"
                            onClick={e => e.stopPropagation()}
                        >
                            {task.projectName}
                        </Link>
                        <span className={dueDateClass}>{dueDateText}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TaskItem;