
import React, { useMemo } from 'react';
import { Project } from './ProjectFormModal';
import ShieldCheckIcon from '../icons/ShieldCheckIcon';

type ProjectHealthStatus = 'On Track' | 'At Risk' | 'Off Track' | 'Completed' | 'Planning';

const getHealthStatus = (project: Project): ProjectHealthStatus => {
    if (project.status === 'Completed') return 'Completed';
    if (project.status === 'Planning') return 'Planning';

    const latestUpdate = (project.updates || []).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
    return latestUpdate?.mood || 'On Track';
};

const statusConfig: Record<ProjectHealthStatus, { color: string; label: string }> = {
    'On Track': { color: 'bg-green-500', label: 'On Track' },
    'At Risk': { color: 'bg-yellow-500', label: 'At Risk' },
    'Off Track': { color: 'bg-red-500', label: 'Off Track' },
    'Completed': { color: 'bg-blue-500', label: 'Completed' },
    'Planning': { color: 'bg-gray-400', label: 'Planning' },
};


const PortfolioHealthWidget: React.FC<{ projects: Project[] }> = ({ projects }) => {
    const healthData = useMemo(() => {
        const counts = {
            'On Track': 0,
            'At Risk': 0,
            'Off Track': 0,
            'Completed': 0,
            'Planning': 0,
        };
        projects.forEach(p => {
            const status = getHealthStatus(p);
            counts[status]++;
        });
        return counts;
    }, [projects]);
    
    const totalProjects = projects.length;

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 h-full">
            <h3 className="text-xl font-semibold text-gray-700 mb-2 flex items-center">
                <ShieldCheckIcon className="w-6 h-6 mr-2 text-gray-400" />
                Portfolio Health
            </h3>
            <p className="text-sm text-gray-500 mb-6">Status breakdown of all projects in the portfolio.</p>
            
            <div className="w-full bg-slate-200 rounded-full h-4 flex overflow-hidden mb-4">
                {Object.entries(healthData).map(([status, count]) => {
                    if (count === 0) return null;
                    const percentage = (count / totalProjects) * 100;
                    return (
                        <div
                            key={status}
                            className={`${statusConfig[status as ProjectHealthStatus].color}`}
                            style={{ width: `${percentage}%` }}
                            title={`${status}: ${count} project(s)`}
                        />
                    );
                })}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2">
                 {Object.entries(healthData).map(([status, count]) => {
                     if (count === 0) return null;
                     const config = statusConfig[status as ProjectHealthStatus];
                     return (
                         <div key={status} className="flex items-center text-sm">
                             <span className={`w-3 h-3 rounded-full mr-2 ${config.color}`}></span>
                             <span className="font-medium text-gray-600">{config.label}:</span>
                             <span className="ml-auto font-semibold text-gray-800">{count}</span>
                         </div>
                     );
                 })}
            </div>
        </div>
    );
};

export default PortfolioHealthWidget;
