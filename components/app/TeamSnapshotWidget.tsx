

import React, { useMemo } from 'react';
import { Project } from './ProjectFormModal';
import { User } from '../../contexts/AuthContext';
import UsersIcon from '../icons/UsersIcon';
import Avatar from './Avatar';
import Button from '../Button';

interface TeamSnapshotWidgetProps {
    projects: Project[];
    users: User[];
    onNavigate: () => void;
}

const TeamSnapshotWidget: React.FC<TeamSnapshotWidgetProps> = ({ projects, users, onNavigate }) => {

    const workloadData = useMemo(() => {
        if (!users.length) return [];
        
        return users.map(user => {
            const openTasks = projects
                .flatMap(p => p.tasks || [])
                .filter(t => t.assigneeId === user.id && t.status !== 'Done')
                .length;
            return { user, openTasks };
        })
        .filter(data => data.openTasks > 0)
        .sort((a, b) => b.openTasks - a.openTasks)
        .slice(0, 5); // Show top 5

    }, [projects, users]);

    return (
        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
             <h2 className="font-semibold text-gray-700 mb-4 text-lg border-b pb-2 flex items-center">
                <UsersIcon className="w-5 h-5 mr-2 text-gray-400" />
                Team Snapshot
            </h2>
             {workloadData.length === 0 ? (
                <div className="text-center py-8 text-sm text-gray-500">No assigned tasks found.</div>
             ) : (
                <ul className="space-y-3">
                    {workloadData.map((member) => (
                        <li key={member.user.id} className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <Avatar name={member.user.fullName} imageUrl={member.user.avatarUrl} className="w-10 h-10 text-base" />
                                <span className="font-medium text-sm text-gray-700">{member.user.fullName}</span>
                            </div>
                            <span className="text-sm font-semibold text-gray-800">{member.openTasks} open tasks</span>
                        </li>
                    ))}
                </ul>
             )}
              <div className="mt-4 pt-4 border-t">
                <Button fullWidth variant="outline" size="sm" onClick={onNavigate}>
                    View Full Directory
                </Button>
            </div>
        </div>
    );
};

export default TeamSnapshotWidget;
