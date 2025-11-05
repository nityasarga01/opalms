
import React, { useMemo } from 'react';
import { Project } from './ProjectFormModal';
import { User } from '../../contexts/AuthContext';
import { formatDistanceToNow, compareDesc } from 'date-fns';
import { parseISO } from 'date-fns/parseISO';
import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import FolderPlusIcon from '../icons/FolderPlusIcon';
import ClipboardDocumentCheckIcon from '../icons/ClipboardDocumentCheckIcon';
import ChatBubbleLeftEllipsisIcon from '../icons/ChatBubbleLeftEllipsisIcon';
import DocumentTextIcon from '../icons/DocumentTextIcon';

type ActivityType = 'project_created' | 'task_completed' | 'update_posted';

interface ActivityItem {
    type: ActivityType;
    id: string;
    date: Date;
    author: User | null;
    text: React.ReactNode;
}

const ActivityIcon: React.FC<{ type: ActivityType }> = ({ type }) => {
    const commonClass = "w-4 h-4";
    switch(type) {
        case 'project_created': return <FolderPlusIcon className={`${commonClass} text-purple-600`} />;
        case 'task_completed': return <ClipboardDocumentCheckIcon className={`${commonClass} text-green-600`} />;
        case 'update_posted': return <ChatBubbleLeftEllipsisIcon className={`${commonClass} text-blue-600`} />;
        default: return null;
    }
}


const PortfolioActivityFeedWidget: React.FC<{ projects: Project[], users: User[] }> = ({ projects, users }) => {
    
    const feedItems = useMemo((): ActivityItem[] => {
        const activities: ActivityItem[] = [];
        const getUser = (id: string | undefined) => users.find(u => u.id === id) || null;

        projects.forEach(p => {
            // Project Creation
            activities.push({
                type: 'project_created',
                id: `proj-create-${p.id}`,
                date: parseISO(p.startDate),
                author: getUser(p.ownerId),
                text: <>created project <Link to={`/app/projects/${p.id}`} className="font-semibold text-sky-600 hover:underline">{p.name}</Link></>
            });
            // Task completions
            (p.tasks || []).filter(t => t.status === 'Done').forEach(t => {
                activities.push({
                    type: 'task_completed',
                    id: `task-done-${t.id}`,
                    date: parseISO(t.updatedAt),
                    author: getUser(t.assigneeId),
                    text: <>completed task "{t.title}" in <Link to={`/app/projects/${p.id}`} className="font-semibold text-sky-600 hover:underline">{p.name}</Link></>
                });
            });
             // Updates
            (p.updates || []).forEach(u => {
                 activities.push({
                    type: 'update_posted',
                    id: `update-${u.id}`,
                    date: parseISO(u.createdAt),
                    author: getUser(u.authorId),
                    text: <>posted an update for <Link to={`/app/projects/${p.id}`} className="font-semibold text-sky-600 hover:underline">{p.name}</Link></>
                 });
            })
        });

        return activities.sort((a,b) => compareDesc(a.date, b.date)).slice(0, 5); // Latest 5 activities

    }, [projects, users]);

    if (feedItems.length === 0) {
        return <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 text-center text-sm text-gray-500">No recent activity.</div>
    }

    return (
        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
            <h3 className="font-semibold text-gray-700 mb-3 text-lg border-b pb-2 flex items-center">
                Recent Activity
            </h3>
            <ul className="space-y-4">
                {feedItems.map(item => (
                    <li key={item.id} className="flex items-start space-x-3">
                         <Avatar name={item.author?.fullName || '?'} imageUrl={item.author?.avatarUrl} className="w-8 h-8 flex-shrink-0 text-xs mt-1" />
                        <div className="flex-grow">
                            <p className="text-sm text-gray-600">
                               <span className="font-semibold text-gray-800">{item.author?.fullName || 'System'}</span> {item.text}
                            </p>
                            <p className="text-xs text-gray-400 mt-0.5">
                                {formatDistanceToNow(item.date, { addSuffix: true })}
                            </p>
                        </div>
                         <div className="flex-shrink-0 mt-2">
                           <ActivityIcon type={item.type} />
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default PortfolioActivityFeedWidget;
