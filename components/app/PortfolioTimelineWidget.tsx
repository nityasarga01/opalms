
import React, { useMemo, useState } from 'react';
import { Project } from './ProjectFormModal';
import { 
    format, 
    eachMonthOfInterval,
    differenceInDays,
} from 'date-fns';
import { startOfYear } from 'date-fns/startOfYear';
import { endOfYear } from 'date-fns/endOfYear';
import { addYears } from 'date-fns/addYears';
import { subYears } from 'date-fns/subYears';
import { Link } from 'react-router-dom';
import ChevronLeftIcon from '../icons/ChevronLeftIcon';
import ChevronRightIcon from '../icons/ChevronRightIcon';

// Health status logic from PortfolioHealthWidget
type ProjectHealthStatus = 'On Track' | 'At Risk' | 'Off Track' | 'Completed' | 'Planning';

const getHealthStatus = (project: Project): ProjectHealthStatus => {
    if (project.status === 'Completed') return 'Completed';
    if (project.status === 'Planning') return 'Planning';

    const latestUpdate = (project.updates || []).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
    return latestUpdate?.mood || 'On Track';
};

const statusConfig: Record<ProjectHealthStatus, { color: string; hoverColor: string; }> = {
    'On Track': { color: 'bg-green-500', hoverColor: 'hover:bg-green-600' },
    'At Risk': { color: 'bg-yellow-500', hoverColor: 'hover:bg-yellow-600' },
    'Off Track': { color: 'bg-red-500', hoverColor: 'hover:bg-red-600' },
    'Completed': { color: 'bg-blue-500', hoverColor: 'hover:bg-blue-600' },
    'Planning': { color: 'bg-gray-400', hoverColor: 'hover:bg-gray-500' },
};


const PortfolioTimelineWidget: React.FC<{ projects: Project[] }> = ({ projects }) => {
    const [viewDate, setViewDate] = useState(new Date());

    const { timelineStart, timelineEnd, months, ganttProjects } = useMemo(() => {
        const timelineStart = startOfYear(viewDate);
        const timelineEnd = endOfYear(viewDate);
        
        const months = eachMonthOfInterval({ start: timelineStart, end: timelineEnd });

        const ganttProjects = projects
            .filter(p => {
                if (!p.startDate || !p.endDate) return false;
                const pStart = new Date(p.startDate);
                const pEnd = new Date(p.endDate);
                // Check if project overlaps with the view year
                return pStart <= timelineEnd && pEnd >= timelineStart;
            })
            .map(project => {
                const pStart = new Date(project.startDate);
                const pEnd = new Date(project.endDate);

                const totalDaysInView = differenceInDays(timelineEnd, timelineStart) + 1;
                
                const clampedStart = pStart < timelineStart ? timelineStart : pStart;
                const clampedEnd = pEnd > timelineEnd ? timelineEnd : pEnd;

                const startOffsetDays = differenceInDays(clampedStart, timelineStart);
                const durationDays = differenceInDays(clampedEnd, clampedStart) + 1;

                const startPercent = (startOffsetDays / totalDaysInView) * 100;
                const durationPercent = (durationDays / totalDaysInView) * 100;

                const health = getHealthStatus(project);
                const taskCompletion = project.tasks.length > 0 ? (project.tasks.filter(t => t.status === 'Done').length / project.tasks.length) * 100 : 0;
                
                const milestones = (project.milestones || [])
                    .map(m => {
                        if(!m.dueDate) return null;
                        const mDate = new Date(m.dueDate);
                        if(mDate >= timelineStart && mDate <= timelineEnd) {
                            const offsetDays = differenceInDays(mDate, timelineStart);
                            return { ...m, offsetPercent: (offsetDays / totalDaysInView) * 100 };
                        }
                        return null;
                    })
                    .filter((m): m is Exclude<typeof m, null> => m !== null);

                return {
                    ...project,
                    gantt: {
                        startPercent,
                        durationPercent,
                        health,
                        taskCompletion,
                        milestones
                    }
                };
            })
            .sort((a,b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
        
        return { timelineStart, timelineEnd, months, ganttProjects };
    }, [projects, viewDate]);

    const handlePrevYear = () => setViewDate(prev => subYears(prev, 1));
    const handleNextYear = () => setViewDate(prev => addYears(prev, 1));

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-gray-700">Portfolio Timeline</h3>
                <div className="flex items-center gap-2">
                    <button onClick={handlePrevYear} className="p-1 rounded-full hover:bg-slate-100"><ChevronLeftIcon className="w-5 h-5 text-gray-500" /></button>
                    <span className="font-semibold text-gray-700 w-16 text-center">{format(viewDate, 'yyyy')}</span>
                    <button onClick={handleNextYear} className="p-1 rounded-full hover:bg-slate-100"><ChevronRightIcon className="w-5 h-5 text-gray-500" /></button>
                </div>
            </div>

            <div className="relative overflow-x-auto">
                <div className="grid grid-cols-12 text-xs font-semibold text-gray-500 border-b border-slate-200">
                    {months.map(month => (
                        <div key={month.toString()} className="text-center p-2 border-r border-slate-100 last:border-r-0">
                            {format(month, 'MMM')}
                        </div>
                    ))}
                </div>
                
                <div className="h-[400px] overflow-y-auto pr-2 relative mt-2">
                    {/* Background grid */}
                    <div className="absolute inset-0 grid grid-cols-12 -z-10">
                         {months.map(month => (
                            <div key={`bg-${month.toString()}`} className="h-full border-r border-slate-100 last:border-r-0"></div>
                         ))}
                    </div>
                    {/* Project Rows */}
                    <div className="space-y-3 relative">
                        {ganttProjects.length === 0 && (
                            <div className="text-center py-10 text-gray-500">No projects active in this year.</div>
                        )}
                        {ganttProjects.map(project => (
                             <div key={project.id} className="relative h-8 group">
                                <Link to={`/app/projects/${project.id}`} 
                                    className={`absolute h-full rounded-md transition-all duration-300 ${statusConfig[project.gantt.health].hoverColor}`}
                                    style={{ 
                                        left: `${project.gantt.startPercent}%`,
                                        width: `${project.gantt.durationPercent}%`
                                    }}
                                    title={`${project.name}\nStatus: ${project.gantt.health}\nCompletion: ${project.gantt.taskCompletion.toFixed(0)}%`}
                                >
                                    <div 
                                        className={`h-full rounded-md ${statusConfig[project.gantt.health].color}`}
                                    >
                                        <div 
                                            className="h-full rounded-md bg-black/20"
                                            style={{ width: `${project.gantt.taskCompletion}%` }}
                                        ></div>
                                    </div>
                                    <span className="absolute inset-0 left-2 flex items-center text-white text-xs font-bold truncate pr-2 pointer-events-none">
                                        {project.name}
                                    </span>
                                </Link>
                                {/* Milestones */}
                                {project.gantt.milestones.map(milestone => (
                                    <div 
                                        key={milestone!.id} 
                                        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-white border-2 border-purple-600 rounded-full z-10 rotate-45"
                                        style={{ left: `${milestone!.offsetPercent}%` }}
                                        title={`Milestone: ${milestone!.title} (Due: ${format(new Date(milestone!.dueDate), 'PP')})`}
                                    ></div>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PortfolioTimelineWidget;
