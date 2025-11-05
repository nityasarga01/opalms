import React from 'react';
import { Project, Milestone } from './ProjectFormModal';
import TrophyIcon from '../icons/TrophyIcon';
import { format, isBefore } from 'date-fns';
import { parseISO } from 'date-fns/parseISO';
import { startOfToday } from 'date-fns/startOfToday';
import Button from '../Button';
import PlusIcon from '../icons/PlusIcon';
import EditIcon from '../icons/EditIcon';

interface MilestonesWidgetProps {
    project: Project;
    onAdd: () => void;
    onEdit: (milestone: Milestone) => void;
}

const MilestoneItem: React.FC<{ milestone: Milestone; project: Project; onEdit: (milestone: Milestone) => void }> = ({ milestone, project, onEdit }) => {
    const totalTasks = (milestone.linkedTaskIds || []).length;
    const completedTasks = project.tasks.filter(t => (milestone.linkedTaskIds || []).includes(t.id) && t.status === 'Done').length;
    const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    
    const isOverdue = milestone.dueDate && isBefore(parseISO(milestone.dueDate), startOfToday());
    
    return (
        <div className="py-2 group">
            <div className="flex justify-between items-start">
                <div className="flex-grow">
                    <span className="font-medium text-gray-800">{milestone.title}</span>
                    {milestone.dueDate && <span className={`ml-2 text-xs ${isOverdue ? 'text-red-500 font-semibold' : 'text-gray-500'}`}>{format(parseISO(milestone.dueDate), 'dd MMM yyyy')}</span>}
                </div>
                <button onClick={() => onEdit(milestone)} className="p-1 rounded-md text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    <EditIcon className="w-4 h-4" />
                </button>
            </div>
            {milestone.description && <p className="text-xs text-gray-500 mb-2">{milestone.description}</p>}
            <div className="w-full bg-slate-200 rounded-full h-2">
                <div className="bg-purple-600 h-2 rounded-full" style={{ width: `${progress}%` }}></div>
            </div>
        </div>
    );
};

const MilestonesWidget: React.FC<MilestonesWidgetProps> = ({ project, onAdd, onEdit }) => {
    const milestones = (project.milestones || []).sort((a,b) => (a.dueDate && b.dueDate) ? new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime() : 0);
    
    return (
        <div className="bg-white p-5 rounded-lg shadow-sm border border-slate-200">
             <div className="flex justify-between items-center mb-3 border-b pb-2 text-md">
                <h3 className="font-semibold text-gray-700 flex items-center">
                    <TrophyIcon className="w-5 h-5" />
                    <span className="ml-2">Milestones</span>
                </h3>
                <Button variant="ghost" size="sm" onClick={onAdd} className="p-1">
                    <PlusIcon className="w-5 h-5" />
                </Button>
            </div>
            <div className="space-y-2 divide-y divide-slate-100 max-h-72 overflow-y-auto pr-2">
                {milestones.length === 0 ? (
                    <p className="text-center text-sm text-gray-500 py-4">No milestones defined. Click '+' to add one.</p>
                ) : (
                    milestones.map(milestone => <MilestoneItem key={milestone.id} milestone={milestone} project={project} onEdit={onEdit} />)
                )}
            </div>
        </div>
    );
};

export default MilestonesWidget;