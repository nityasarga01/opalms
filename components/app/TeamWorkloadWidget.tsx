
import React, { useMemo, useState, useEffect } from 'react';
import { Project } from './ProjectFormModal';
import UsersIcon from '../icons/UsersIcon';
import { User } from '../../contexts/AuthContext';

interface TeamWorkloadWidgetProps {
    projects: Project[];
}

const COLORS = ['#38bdf8', '#fbbf24', '#4ade80', '#a78bfa', '#f472b6'];

const TeamWorkloadWidget: React.FC<TeamWorkloadWidgetProps> = ({ projects }) => {
    const [users, setUsers] = useState<User[]>([]);

    useEffect(() => {
        const savedUsers = localStorage.getItem('opaims-users');
        if (savedUsers) setUsers(JSON.parse(savedUsers));
    }, []);

    const workloadData = useMemo(() => {
        if (!users.length) return [];
        
        const taskCounts = users.map(user => {
            const count = projects
                .flatMap(p => p.tasks)
                .filter(t => t.assigneeId === user.id && t.status !== 'Done')
                .length;
            return { user, count };
        });

        return taskCounts
            .filter(data => data.count > 0) // Only show users with tasks
            .sort((a, b) => b.count - a.count)
            .slice(0, 5); // Show top 5 for brevity

    }, [projects, users]);

    const maxCount = Math.max(...workloadData.map(d => d.count), 1);

    if (workloadData.length === 0) {
        return (
            <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 h-full flex flex-col items-center justify-center text-center">
                 <UsersIcon className="w-10 h-10 text-gray-300 mb-3" />
                 <h3 className="font-semibold text-gray-700">Team Workload</h3>
                 <p className="text-sm text-gray-500">No assigned tasks found.</p>
            </div>
        )
    }

    return (
        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
             <h3 className="font-semibold text-gray-700 mb-4 text-lg border-b pb-2 flex items-center">
                <UsersIcon className="w-5 h-5 mr-2 text-gray-400" />
                Team Workload Snapshot
            </h3>
            <div className="space-y-3">
                {workloadData.map((member, index) => (
                    <div key={member.user.id} className="grid grid-cols-12 gap-2 items-center text-sm">
                        <div className="col-span-4 text-gray-600 font-medium truncate">{member.user.fullName}</div>
                        <div className="col-span-7">
                            <div 
                                className="h-5 rounded-sm flex items-center px-2"
                                style={{
                                    width: `${(member.count / maxCount) * 100}%`,
                                    backgroundColor: COLORS[index % COLORS.length]
                                }}
                            >
                                <span className="text-white font-bold text-xs">{member.count}</span>
                            </div>
                        </div>
                        <div className="col-span-1 text-right font-semibold text-gray-600">{member.count}</div>
                    </div>
                ))}
            </div>
             <p className="text-xs text-gray-400 text-center mt-3">Showing top 5 team members by open tasks.</p>
        </div>
    );
};

export default TeamWorkloadWidget;
