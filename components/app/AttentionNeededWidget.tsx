
import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Project } from './ProjectFormModal';
import { differenceInDays, isBefore } from 'date-fns';
import ArrowUpRightIcon from '../icons/ArrowUpRightIcon';
import ExclamationTriangleIcon from '../icons/ExclamationTriangleIcon';

interface AttentionNeededWidgetProps {
    projects: Project[];
}

const AttentionNeededWidget: React.FC<AttentionNeededWidgetProps> = ({ projects }) => {
    const navigate = useNavigate();

    const attentionItems = useMemo(() => {
        const overdueTasks = projects.flatMap(p => 
            (p.tasks || [])
                .filter(t => t.status !== 'Done' && t.dueDate && isBefore(new Date(t.dueDate), new Date()))
                .map(t => ({
                    type: 'task' as const,
                    id: `${p.id}-${t.id}`,
                    title: t.title,
                    subtitle: `Project: ${p.name}`,
                    daysOverdue: differenceInDays(new Date(), new Date(t.dueDate)),
                    projectId: p.id,
                }))
        ).sort((a,b) => b.daysOverdue - a.daysOverdue);
        
        const criticalRisks = projects.flatMap(p => 
             (p.risks || [])
                .filter(r => r.status === 'Open' && r.impact === 'High')
                 .map(r => ({
                    type: 'risk' as const,
                    id: `${p.id}-${r.id}`,
                    title: r.description,
                    subtitle: `Project: ${p.name}`,
                    projectId: p.id,
                 }))
        );

        return [...overdueTasks.slice(0, 3), ...criticalRisks.slice(0, 2)];

    }, [projects]);


    if (attentionItems.length === 0) {
        return (
            <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 h-full flex flex-col items-center justify-center text-center">
                 <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                 </div>
                 <h3 className="font-semibold text-gray-700">All Clear!</h3>
                 <p className="text-sm text-gray-500">No urgent items need your attention.</p>
            </div>
        )
    }

    return (
        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
            <h3 className="font-semibold text-gray-700 mb-3 text-lg border-b pb-2 flex items-center">
                <ExclamationTriangleIcon className="w-5 h-5 mr-2 text-yellow-500" />
                Attention Needed
            </h3>
            <ul className="space-y-2">
                {attentionItems.map(item => (
                    <li key={item.id} className="p-2 bg-slate-50 rounded-md hover:bg-slate-100 transition-colors">
                        <button onClick={() => navigate(`/app/projects/${item.projectId}`)} className="w-full text-left flex justify-between items-center">
                            <div>
                                <p className="font-medium text-sm text-sky-700">{item.title}</p>
                                <p className="text-xs text-gray-500">{item.subtitle} 
                                {item.type === 'task' && <span className="text-red-600 font-semibold ml-2">({item.daysOverdue} days overdue)</span>}
                                {item.type === 'risk' && <span className="text-red-600 font-semibold ml-2">(High Impact)</span>}
                                </p>
                            </div>
                            <ArrowUpRightIcon className="w-5 h-5 text-gray-400 flex-shrink-0" />
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default AttentionNeededWidget;
