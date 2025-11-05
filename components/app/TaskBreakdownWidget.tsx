import React, { useState, useMemo, useEffect } from 'react';
import { Project } from './ProjectFormModal';
import DonutChart from './DonutChart';
import ClipboardDocumentCheckIcon from '../icons/ClipboardDocumentCheckIcon';
import { User } from '../../contexts/AuthContext';
import Avatar from './Avatar';
import FlagIcon from '../icons/FlagIcon';
import UsersIcon from '../icons/UsersIcon';
import ReportIcon from '../icons/ReportIcon';

type BreakdownTab = 'status' | 'priority' | 'assignee';

// --- Tab Button Component ---
const TabButton: React.FC<{ label: string; isActive: boolean; onClick: () => void, icon: React.ReactNode }> = ({ label, isActive, onClick, icon }) => (
    <button
        onClick={onClick}
        className={`flex items-center space-x-2 px-3 py-1.5 text-xs font-semibold rounded-full transition-all duration-200 transform hover:scale-105
            ${
                isActive 
                    ? 'bg-sky-600 text-white shadow-md' 
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
            }
        `}
    >
        {icon}
        <span>{label}</span>
    </button>
);

// --- Priority Chart Component ---
const PriorityChart: React.FC<{ data: Record<string, number> }> = ({ data }) => {
    const priorities = [
        { key: 'Urgent', color: 'bg-red-500', iconColor: 'text-red-500' },
        { key: 'High', color: 'bg-orange-500', iconColor: 'text-orange-500' },
        { key: 'Medium', color: 'bg-yellow-500', iconColor: 'text-yellow-500' },
        { key: 'Low', color: 'bg-sky-500', iconColor: 'text-sky-500' },
    ] as const;

    const totalTasks = Object.values(data).reduce((sum, count) => sum + count, 0);

    if (totalTasks === 0) {
        return <div className="flex items-center justify-center h-full text-sm text-gray-500">No tasks with priorities set.</div>;
    }

    const maxCount = Math.max(...Object.values(data), 1);

    return (
        <div className="flex justify-around items-end h-full pt-4 px-2 space-x-2">
            {priorities.map(p => {
                const count = data[p.key] || 0;
                const heightPercent = (count / maxCount) * 100;
                return (
                    <div key={p.key} className="flex flex-col items-center flex-1 group">
                        <div className="text-sm font-bold text-gray-700 mb-1">{count}</div>
                        <div className="w-full h-48 bg-slate-100 rounded-t-lg flex items-end">
                            <div
                                className={`${p.color} w-full rounded-t-md transition-all duration-300 ease-out group-hover:opacity-80`}
                                style={{ height: `${heightPercent}%` }}
                                title={`${p.key}: ${count} tasks`}
                            />
                        </div>
                        <div className={`mt-2 text-xs font-semibold ${p.iconColor} flex items-center`}>
                           <FlagIcon className="w-3 h-3 mr-1"/> {p.key}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};


// --- Main Widget Component ---
const TaskBreakdownWidget: React.FC<{ project: Project }> = ({ project }) => {
    const [activeTab, setActiveTab] = useState<BreakdownTab>('status');
    const [users, setUsers] = useState<User[]>([]);

    useEffect(() => {
        const savedUsers = localStorage.getItem('opaims-users');
        if (savedUsers) setUsers(JSON.parse(savedUsers));
    }, []);

    const taskData = useMemo(() => {
        const byStatus = { 'To Do': 0, 'In Progress': 0, 'Done': 0 };
        const byPriority = { Urgent: 0, High: 0, Medium: 0, Low: 0 };
        const byAssignee: Record<string, { user: User | null, count: number }> = {};

        (project.tasks || []).forEach(task => {
            byStatus[task.status]++;
            byPriority[task.priority]++;
            const assigneeId = task.assigneeId || 'unassigned';
            if (!byAssignee[assigneeId]) {
                byAssignee[assigneeId] = { user: users.find(u => u.id === assigneeId) || null, count: 0 };
            }
            byAssignee[assigneeId].count++;
        });

        return {
            byStatus,
            byPriority,
            byAssignee: Object.values(byAssignee).sort((a,b) => b.count - a.count),
        };
    }, [project.tasks, users]);

    const renderContent = () => {
        switch(activeTab) {
            case 'status':
                return <DonutChart title="" data={taskData.byStatus} />;
            case 'priority':
                return <PriorityChart data={taskData.byPriority} />;
            case 'assignee':
                if (taskData.byAssignee.length === 0) {
                    return <div className="flex items-center justify-center h-full text-sm text-gray-500">No tasks have been assigned.</div>;
                }
                return (
                     <ul className="space-y-2 h-full overflow-y-auto pr-2">
                        {taskData.byAssignee.map(({ user, count }) => (
                            <li key={user?.id || 'unassigned'} className="flex items-center justify-between p-2 rounded-md hover:bg-slate-50">
                                <div className="flex items-center space-x-3">
                                    <Avatar name={user?.fullName || 'Unassigned'} imageUrl={user?.avatarUrl} className="w-8 h-8 text-xs" />
                                    <span className="text-sm font-medium text-gray-700">{user?.fullName || 'Unassigned'}</span>
                                </div>
                                <span className="font-bold text-gray-800 bg-slate-100 px-2 py-0.5 rounded-full text-xs">{count} tasks</span>
                            </li>
                        ))}
                    </ul>
                );
        }
    }

    return (
        <div className="bg-white p-5 rounded-lg shadow-sm border border-slate-200 flex flex-col">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-gray-700 text-lg flex items-center flex-shrink-0">
                    <ClipboardDocumentCheckIcon className="w-5 h-5 mr-2" /> Task Breakdown
                </h3>
                <div className="flex space-x-2 p-1 bg-slate-100 rounded-full">
                    <TabButton label="Status" isActive={activeTab === 'status'} onClick={() => setActiveTab('status')} icon={<ReportIcon className="w-3 h-3" />} />
                    <TabButton label="Priority" isActive={activeTab === 'priority'} onClick={() => setActiveTab('priority')} icon={<FlagIcon className="w-3 h-3"/>} />
                    <TabButton label="Assignee" isActive={activeTab === 'assignee'} onClick={() => setActiveTab('assignee')} icon={<UsersIcon className="w-3 h-3"/>} />
                </div>
            </div>
            <div className="flex-grow mt-4">
                {renderContent()}
            </div>
        </div>
    );
};

export default TaskBreakdownWidget;
