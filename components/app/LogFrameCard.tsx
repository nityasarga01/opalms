import React, { useMemo } from 'react';
import { LogFrame, Project } from './ProjectFormModal';
import Button from '../Button';
import EditIcon from '../icons/EditIcon';
import TrashIcon from '../icons/TrashIcon';

interface LogFrameCardProps {
    logframe: LogFrame;
    project?: Project;
    onEdit: () => void;
    onDelete: () => void;
}

const LogFrameCard: React.FC<LogFrameCardProps> = ({ logframe, project, onEdit, onDelete }) => {
    const { progress, activityCount, outcomeCount } = useMemo(() => {
        if (!project) return { progress: 0, activityCount: 0, outcomeCount: 0 };
        
        const activityRows = logframe.rows.filter(r => r.level === 'activity');
        const outcomeRows = logframe.rows.filter(r => r.level === 'outcome');
        if (activityRows.length === 0) return { progress: 0, activityCount: 0, outcomeCount: outcomeRows.length };

        const allLinkedTaskIds = new Set(activityRows.flatMap(r => r.linkedTaskIds || []));
        const linkedTasks = project.tasks.filter(t => allLinkedTaskIds.has(t.id));
        if (linkedTasks.length === 0) return { progress: 0, activityCount: activityRows.length, outcomeCount: outcomeRows.length };

        const completedTasks = linkedTasks.filter(t => t.status === 'Done').length;
        const progress = (completedTasks / linkedTasks.length) * 100;
        
        return {
            progress: isNaN(progress) ? 0 : progress,
            activityCount: activityRows.length,
            outcomeCount: outcomeRows.length
        };

    }, [logframe, project]);

    return (
        <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 flex flex-col border border-slate-200">
            <div className="p-4 flex-grow">
                <h3 className="font-bold text-sky-700 truncate">{logframe.title}</h3>
                <p className="text-sm text-gray-500 truncate mb-4">Project: {logframe.projectName}</p>
                <div className="space-y-3">
                    <div>
                        <div className="flex justify-between text-sm mb-1">
                            <span className="font-medium text-gray-600">Overall Progress</span>
                            <span className="font-semibold text-gray-800">{progress.toFixed(0)}%</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2.5">
                            <div className="bg-sky-600 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                        </div>
                    </div>
                    <div className="flex justify-around text-center text-sm pt-2">
                        <div>
                            <p className="font-bold text-lg text-gray-700">{outcomeCount}</p>
                            <p className="text-xs text-gray-500">Outcomes</p>
                        </div>
                         <div>
                            <p className="font-bold text-lg text-gray-700">{activityCount}</p>
                            <p className="text-xs text-gray-500">Activities</p>
                        </div>
                    </div>
                </div>
            </div>
             <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex justify-end items-center space-x-2">
                <Button variant="ghost" size="sm" onClick={onDelete} className="text-red-500 hover:bg-red-100" leftIcon={<TrashIcon className="w-4 h-4"/>}>
                    Delete
                </Button>
                <Button variant="outline" size="sm" onClick={onEdit} leftIcon={<EditIcon className="w-4 h-4" />}>
                    View / Edit
                </Button>
            </div>
        </div>
    );
};

export default LogFrameCard;
