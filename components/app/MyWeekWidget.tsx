import React, { useMemo, useCallback } from 'react';
// FIX: Consolidated date-fns imports and corrected the import path for parseISO.
import { 
    endOfWeek,
    isBefore,
    isSameDay,
    isWithinInterval,
    compareAsc,
    startOfDay,
    parseISO,
} from 'date-fns';
import { useAuth } from '../../contexts/AuthContext';
import { Project, Task } from './ProjectFormModal';
import TaskItem from './TaskItem';
import UserProfileIcon from '../icons/UserProfileIcon';

interface CategorizedTasks {
  overdue: (Task & { projectName: string; projectId: string })[];
  dueToday: (Task & { projectName: string; projectId: string })[];
  dueThisWeek: (Task & { projectName: string; projectId: string })[];
}

interface MyWeekWidgetProps {
    projects: Project[];
    onProjectsUpdate: (updatedProjects: Project[]) => void;
}

const MyWeekWidget: React.FC<MyWeekWidgetProps> = ({ projects, onProjectsUpdate }) => {
    const { user } = useAuth();

    const categorizedTasks = useMemo((): CategorizedTasks => {
        if (!user || !projects) return { overdue: [], dueToday: [], dueThisWeek: [] };

        const userTasks = projects.flatMap(p =>
            (p.tasks || [])
                .filter(t => t.assigneeId === user.id && t.status !== 'Done')
                .map(t => ({ ...t, projectName: p.name, projectId: p.id }))
        );
        
        const today = new Date();
        const todayStart = startOfDay(today);
        const endOfThisWeek = endOfWeek(today, { weekStartsOn: 1 });

        const overdue = userTasks
            .filter(t => t.dueDate && isBefore(parseISO(t.dueDate), todayStart))
            .sort((a,b) => compareAsc(parseISO(a.dueDate!), parseISO(b.dueDate!)));

        const dueToday = userTasks
            .filter(t => t.dueDate && isSameDay(parseISO(t.dueDate), today))
            .sort((a,b) => a.title.localeCompare(b.title));

        const dueThisWeek = userTasks
            .filter(t => {
                if (!t.dueDate) return false;
                const dueDate = parseISO(t.dueDate);
                return !isSameDay(dueDate, today) && isWithinInterval(dueDate, { start: todayStart, end: endOfThisWeek });
            })
            .sort((a,b) => compareAsc(parseISO(a.dueDate!), parseISO(b.dueDate!)));
        
        return { overdue, dueToday, dueThisWeek };
    }, [user, projects]);

    const handleToggleComplete = useCallback((taskId: string, projectId: string) => {
        const updatedProjects = projects.map(p => {
            if (p.id === projectId) {
                const updatedTasks = p.tasks.map(t => {
                    if (t.id === taskId) {
                        return { ...t, status: 'Done' as const, updatedAt: new Date().toISOString() };
                    }
                    return t;
                });
                return { ...p, tasks: updatedTasks };
            }
            return p;
        });
        onProjectsUpdate(updatedProjects);
    }, [projects, onProjectsUpdate]);
    
    const totalTasks = categorizedTasks.overdue.length + categorizedTasks.dueToday.length + categorizedTasks.dueThisWeek.length;

    const renderTaskSection = (title: string, tasks: (Task & { projectName: string; projectId: string })[], titleColor: string) => {
        if (tasks.length === 0) return null;
        return (
            <div>
                <h3 className={`font-semibold ${titleColor} text-sm mb-2`}>{title} ({tasks.length})</h3>
                <div className="space-y-2">
                    {tasks.map(task => 
                        <TaskItem 
                            key={task.id} 
                            task={task} 
                            onToggleComplete={() => handleToggleComplete(task.id, task.projectId)} 
                        />
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 h-full">
             <h2 className="font-semibold text-gray-700 mb-4 text-lg border-b pb-2 flex items-center">
                <UserProfileIcon className="w-5 h-5 mr-2 text-gray-400" />
                My Week
            </h2>
            {totalTasks === 0 ? (
                <div className="text-center p-8 text-gray-500">
                    <p>You have no upcoming or overdue tasks. Great job!</p>
                </div>
            ) : (
                <div className="space-y-5 max-h-[600px] overflow-y-auto pr-2">
                    {renderTaskSection("Overdue", categorizedTasks.overdue, 'text-red-600')}
                    {renderTaskSection("Due Today", categorizedTasks.dueToday, 'text-yellow-600')}
                    {renderTaskSection("Due This Week", categorizedTasks.dueThisWeek, 'text-blue-600')}
                </div>
            )}
        </div>
    );
};

export default MyWeekWidget;