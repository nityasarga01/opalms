
import React, { useState } from 'react';
import { Activity, Project } from './ProjectFormModal';
import { User, useAuth } from '../../contexts/AuthContext';
import { PERMISSIONS } from '../../services/permissionService';
import { format } from 'date-fns/format';
import { parseISO } from 'date-fns/parseISO';
import Avatar from './Avatar';
import Button from '../Button';
import { generateActivityReport, generateSocialPostFromProjectActivity } from '../../services/geminiService';
import { useToast } from '../../contexts/ToastContext';
import EditIcon from '../icons/EditIcon';
import AiGenerator from './AiGenerator';
import DocumentTextIcon from '../icons/DocumentTextIcon';
import ChatBubbleLeftEllipsisIcon from '../icons/ChatBubbleLeftEllipsisIcon';

interface ActivityCardProps {
    activity: Activity;
    project: Project;
    allUsers: User[];
    onUpdateActivity: (updatedActivity: Activity) => void;
    onEdit: (activity: Activity) => void;
}

const ActivityCard: React.FC<ActivityCardProps> = ({ activity, project, allUsers, onUpdateActivity, onEdit }) => {
    const { user, can } = useAuth();
    const { showToast } = useToast();
    const createdBy = allUsers.find(u => u.id === activity.createdBy);
    const linkedTask = project.tasks.find(t => t.id === activity.taskId);

    const [activeGenerator, setActiveGenerator] = useState<'report' | 'post' | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    
    const activityDate = activity.date ? parseISO(activity.date) : null;
    const isValidDate = activityDate && !isNaN(activityDate.getTime());

    const canEdit = user && (activity.createdBy === user.id || can(PERMISSIONS.PROJECT_MANAGE_ACTIVITIES, project));

    const handleGenerate = async (type: 'report' | 'post', customPrompt: string) => {
        setIsGenerating(true);
        try {
            if (type === 'report') {
                const kpiDetails = project.kpis.map(k => ({ name: k.name, unit: k.unit, id: k.id }));
                const report = await generateActivityReport(activity, project.name, kpiDetails, linkedTask?.title, customPrompt);
                onUpdateActivity({ ...activity, aiGeneratedReport: report });
            } else {
                const post = await generateSocialPostFromProjectActivity(activity, project.name, customPrompt);
                onUpdateActivity({ ...activity, aiGeneratedSocialPost: post });
            }
        } catch (e) {
            showToast(e instanceof Error ? e.message : `Failed to generate ${type}`, 'error');
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className="flex justify-between items-start">
                <div>
                    <h4 className="font-bold text-gray-800">{activity.title}</h4>
                    <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                        <Avatar name={createdBy?.fullName || '?'} imageUrl={createdBy?.avatarUrl} className="w-5 h-5" />
                        <span>{createdBy?.fullName || 'Unknown User'}</span>
                        <span>•</span>
                        <span>{isValidDate ? format(activityDate, 'PP') : 'No Date'}</span>
                        {linkedTask && (
                           <><span>•</span><span>Task: {linkedTask.title}</span></>
                        )}
                    </div>
                </div>
                {canEdit && (
                   <Button onClick={() => onEdit(activity)} variant="ghost" size="sm" className="p-2 text-gray-500 hover:text-sky-600" aria-label="Edit Activity"><EditIcon className="w-4 h-4"/></Button>
                )}
            </div>
            <p className="text-sm text-gray-600 mt-2">{activity.description}</p>
            
            {activity.kpiContributions.length > 0 && (
                <div className="mt-3">
                    <p className="text-xs font-semibold text-gray-500">KPI Impact:</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                        {activity.kpiContributions.map(c => {
                             const kpi = project.kpis.find(k => k.id === c.kpiId);
                             return (
                                 <div key={c.kpiId} className="px-2 py-1 bg-sky-100 text-sky-800 rounded-md text-xs">
                                     <strong>{kpi?.name || 'Unknown KPI'}:</strong> {c.value} {kpi?.unit}
                                 </div>
                             )
                        })}
                    </div>
                </div>
            )}
            
            {activity.notes && <p className="text-sm italic text-gray-500 mt-3 border-l-2 pl-3 border-gray-300">Notes: {activity.notes}</p>}

            <div className="mt-4 pt-3 border-t flex items-center space-x-2">
                 <Button onClick={() => setActiveGenerator(activeGenerator === 'report' ? null : 'report')} size="sm" variant="outline" leftIcon={<DocumentTextIcon className="w-4 h-4"/>}>
                    {activity.aiGeneratedReport ? 'View Report' : 'AI Report'}
                </Button>
                <Button onClick={() => setActiveGenerator(activeGenerator === 'post' ? null : 'post')} size="sm" variant="outline" leftIcon={<ChatBubbleLeftEllipsisIcon className="w-4 h-4"/>}>
                    {activity.aiGeneratedSocialPost ? 'View Post' : 'AI Post'}
                </Button>
            </div>

            {activeGenerator === 'report' && (
                <AiGenerator
                    title="Activity Report Generator"
                    existingContent={activity.aiGeneratedReport}
                    onGenerate={(prompt) => handleGenerate('report', prompt)}
                    isGenerating={isGenerating}
                    onClose={() => setActiveGenerator(null)}
                />
            )}
             {activeGenerator === 'post' && (
                <AiGenerator
                    title="Social Post Generator"
                    existingContent={activity.aiGeneratedSocialPost}
                    onGenerate={(prompt) => handleGenerate('post', prompt)}
                    isGenerating={isGenerating}
                    onClose={() => setActiveGenerator(null)}
                    isPost={true}
                />
            )}
        </div>
    );
};

export default ActivityCard;
