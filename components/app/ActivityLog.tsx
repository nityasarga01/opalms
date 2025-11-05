
import React, { useMemo, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Project, sanitizeProject } from './ProjectFormModal';
import { formatDistanceToNow } from 'date-fns/formatDistanceToNow';
import { compareDesc } from 'date-fns/compareDesc';
import { parseISO } from 'date-fns/parseISO';

// Icons for different activity types
import FolderPlusIcon from '../icons/FolderPlusIcon';
import ClipboardPlusIcon from '../icons/ClipboardPlusIcon';
import ChatBubbleLeftEllipsisIcon from '../icons/ChatBubbleLeftEllipsisIcon';
import DocumentTextIcon from '../icons/DocumentTextIcon';

type ActivityType = 'project_created' | 'task_assigned' | 'update_posted' | 'comment_added';

interface ActivityItem {
    type: ActivityType;
    id: string; // Unique ID for the activity item
    date: Date;
    projectId: string;
    text: string;
    subText?: string;
}

const ActivityIcon: React.FC<{ type: ActivityType }> = ({ type }) => {
    const commonClass = "w-5 h-5";
    switch(type) {
        case 'project_created': return <FolderPlusIcon className={`${commonClass} text-purple-600`} />;
        case 'task_assigned': return <ClipboardPlusIcon className={`${commonClass} text-blue-600`} />;
        case 'update_posted': return <DocumentTextIcon className={`${commonClass} text-green-600`} />;
        case 'comment_added': return <ChatBubbleLeftEllipsisIcon className={`${commonClass} text-orange-600`} />;
        default: return null;
    }
}

const ActivityLog: React.FC = () => {
    const { user } = useAuth();
    const [projects, setProjects] = useState<Project[]>([]);
    
    useEffect(() => {
        const savedProjects = localStorage.getItem('opaims-projects');
        if (savedProjects) {
            setProjects(JSON.parse(savedProjects).map(sanitizeProject));
        }
    }, []);

    const userActivities = useMemo((): ActivityItem[] => {
        if (!user || projects.length === 0) return [];
        
        const activities: ActivityItem[] = [];

        projects.forEach(project => {
            // Project Created
            if (project.ownerId === user.id) {
                activities.push({
                    type: 'project_created',
                    id: `proj-create-${project.id}`,
                    date: parseISO(project.startDate), // Using startDate as creation proxy
                    projectId: project.id,
                    text: `You created the project:`,
                    subText: project.name,
                });
            }

            (project.tasks || []).forEach(task => {
                // Comments added by User
                (task.comments || []).forEach(comment => {
                    if(comment.authorId === user.id) {
                        activities.push({
                            type: 'comment_added',
                            id: `comment-${comment.id}`,
                            date: parseISO(comment.createdAt),
                            projectId: project.id,
                            text: `You commented on task "${task.title}":`,
                            subText: `"${comment.text}"`,
                        });
                    }
                })
            });
            
            // Updates posted by User
            (project.updates || []).forEach(update => {
                if(update.authorId === user.id) {
                    activities.push({
                        type: 'update_posted',
                        id: `update-${update.id}`,
                        date: parseISO(update.createdAt),
                        projectId: project.id,
                        text: `You posted an update on "${project.name}":`,
                        subText: update.title,
                    })
                }
            });
        });

        return activities.sort((a, b) => compareDesc(a.date, b.date));

    }, [user, projects]);

    return (
        <div>
            <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800">Activity Log</h3>
                <p className="text-sm text-gray-500">A record of your recent actions across all projects.</p>
            </div>
            <ul className="divide-y divide-gray-200 max-h-[60vh] overflow-y-auto">
                {userActivities.length === 0 ? (
                    <li className="p-6 text-center text-sm text-gray-500">No recent activity found.</li>
                ) : (
                    userActivities.map(activity => (
                        <li key={activity.id} className="p-4 hover:bg-slate-50">
                            <Link to={`/app/projects/${activity.projectId}`} className="flex items-start space-x-4">
                                <div className="mt-1">
                                    <ActivityIcon type={activity.type} />
                                </div>
                                <div className="flex-grow min-w-0">
                                    <p className="text-sm text-gray-700">{activity.text}</p>
                                    {activity.subText && <p className="text-sm font-semibold text-gray-900 line-clamp-2">{activity.subText}</p>}
                                </div>
                                <div className="text-xs text-gray-400 flex-shrink-0 whitespace-nowrap">
                                    {formatDistanceToNow(activity.date, { addSuffix: true })}
                                </div>
                            </Link>
                        </li>
                    ))
                )}
            </ul>
        </div>
    );
};

export default ActivityLog;
