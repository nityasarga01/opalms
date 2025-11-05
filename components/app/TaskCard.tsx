
import React from 'react';
import { Task } from './ProjectFormModal';
import { User } from '../../contexts/AuthContext';
import Avatar from './Avatar';
import FlagIcon from '../icons/FlagIcon';
import KpiProgressIcon from '../icons/KpiProgressIcon';
import { isBefore } from 'date-fns/isBefore';
import { formatDistanceToNow } from 'date-fns/formatDistanceToNow';
import { parseISO } from 'date-fns/parseISO';
import { startOfToday } from 'date-fns/startOfToday';

const SubtaskIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z" />
    </svg>
);

const CalendarIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0h18" />
    </svg>
);


interface TaskCardProps {
  task: Task & { projectName?: string };
  onEditTask: (task: Task) => void;
  users: User[];
}

const priorityConfig = {
    Urgent: { color: 'text-red-600', label: 'Urgent' },
    High: { color: 'text-orange-500', label: 'High' },
    Medium: { color: 'text-yellow-500', label: 'Medium' },
    Low: { color: 'text-sky-500', label: 'Low' },
};


const TaskCard: React.FC<TaskCardProps> = ({ task, onEditTask, users = [] }) => {
    const { title, dueDate, assigneeId, subtasks, projectName, priority = 'Medium', kpiContributions } = task;

    const assignee = React.useMemo(() => {
        if (!assigneeId) return null;
        return users.find(u => u.id === assigneeId) || null;
    }, [assigneeId, users]);

    const completedSubtasks = (subtasks || []).filter(st => st.isCompleted).length;
    
    const parsedDueDate = dueDate ? parseISO(dueDate) : null;
    const isOverdue = parsedDueDate && isBefore(parsedDueDate, startOfToday());
    const dueDateText = parsedDueDate ? formatDistanceToNow(parsedDueDate, { addSuffix: true }) : null;
    const dueDateColorClass = isOverdue ? 'text-red-600 font-semibold' : 'text-gray-600';

    return (
        <div 
            draggable="true"
            onClick={() => onEditTask(task)}
            className="bg-white p-3 rounded-md shadow-sm hover:shadow-lg border border-gray-200 cursor-pointer transition-all duration-150 ease-in-out hover:border-sky-300 flex flex-col gap-3"
        >
            {/* Project Name Header */}
            {projectName && (
                <div className="text-xs font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full self-start">
                    {projectName}
                </div>
            )}
            
            {/* Task Title */}
            <p className="font-semibold text-gray-800 leading-snug">{title}</p>

            {/* Icons row */}
            <div className="flex flex-wrap items-center text-xs text-gray-600 gap-x-3 gap-y-1">
                {/* Priority */}
                <div className="flex items-center" title={`Priority: ${priorityConfig[priority].label}`}>
                    <FlagIcon className={`w-4 h-4 mr-1 ${priorityConfig[priority].color}`} />
                    <span>{priorityConfig[priority].label}</span>
                </div>
                {/* Due Date */}
                {dueDate && (
                    <div className={`flex items-center ${dueDateColorClass}`} title={`Due ${dueDateText}`}>
                        <CalendarIcon className="w-4 h-4 mr-1" />
                        <span>{dueDateText}</span>
                    </div>
                )}
            </div>
            
            {/* Bottom row */}
            <div className="flex justify-between items-center mt-1 pt-2 border-t border-gray-100">
                {/* Subtasks & KPIs */}
                <div className="flex items-center text-xs text-gray-600 gap-x-3">
                    {(subtasks || []).length > 0 && (
                        <div className="flex items-center" title={`${completedSubtasks} of ${subtasks.length} subtasks completed`}>
                            <SubtaskIcon className="w-4 h-4 mr-1 text-gray-400" />
                            <span>{completedSubtasks}/{subtasks.length}</span>
                        </div>
                    )}
                    {(kpiContributions || []).length > 0 && (
                        <div className="flex items-center" title={`${kpiContributions.length} KPI(s) linked`}>
                            <KpiProgressIcon className="w-4 h-4 mr-1 text-gray-400" />
                        </div>
                    )}
                </div>
                
                {/* Assignee Avatar */}
                {assignee && (
                    <Avatar 
                        name={assignee.fullName} 
                        imageUrl={assignee.avatarUrl} 
                        className="w-6 h-6 text-xs" 
                    />
                )}
            </div>
        </div>
    );
};

export default TaskCard;
