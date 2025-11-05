import React from 'react';
import { User, UserRole } from '../../contexts/AuthContext';
import { Project } from './ProjectFormModal';
import Button from '../Button';
import Avatar from './Avatar';

const getRoleChipClass = (role: UserRole) => {
    switch (role) {
        case 'ngo_admin': return 'bg-sky-100 text-sky-800';
        case 'project_manager': return 'bg-purple-100 text-purple-800';
        case 'team_member': return 'bg-green-100 text-green-800';
        case 'super_admin': return 'bg-red-100 text-red-800';
        default: return 'bg-gray-100 text-gray-800';
    }
};

const formatRoleName = (role: UserRole) => {
    if (role === 'ngo_admin') return 'Organization Admin';
    return role.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
};

interface UserCardProps {
    user: User, 
    projects: Project[], 
}

const UserCard: React.FC<UserCardProps> = ({ user, projects }) => {
    const assignedProjectsCount = projects.filter(p => (p.teamMemberIds || []).includes(user.id) || p.ownerId === user.id).length;
    const openTasksCount = projects.flatMap(p => p.tasks || []).filter(t => t.assigneeId === user.id && t.status !== 'Done').length;

    return (
        <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 flex flex-col border border-slate-200 h-full">
            <div className="p-5 flex-grow">
                <div className="flex items-center space-x-4 mb-4">
                    <Avatar imageUrl={user.avatarUrl} name={user.fullName} className="w-16 h-16 text-2xl" />
                    <div className="flex-grow min-w-0">
                        <h3 className="text-xl font-bold text-gray-800 truncate" title={user.fullName}>{user.fullName}</h3>
                        <p className="text-sm text-gray-500 truncate" title={user.email}>{user.email}</p>
                        <span className={`mt-2 px-2 py-0.5 text-xs font-semibold rounded-full inline-block ${getRoleChipClass(user.role)}`}>
                            {formatRoleName(user.role)}
                        </span>
                    </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-center border-t pt-4">
                    <div>
                        <p className="text-2xl font-bold text-sky-600">{assignedProjectsCount}</p>
                        <p className="text-xs text-gray-500">Assigned Projects</p>
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-sky-600">{openTasksCount}</p>
                        <p className="text-xs text-gray-500">Open Tasks</p>
                    </div>
                </div>
            </div>

            <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 mt-auto text-center font-medium text-sky-600">
               View Profile
            </div>
        </div>
    );
};

export default UserCard;