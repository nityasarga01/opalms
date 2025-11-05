
import React, { useMemo } from 'react';
import { Project } from './ProjectFormModal';
import { User } from '../../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns/formatDistanceToNow';
import { compareDesc } from 'date-fns/compareDesc';
import { parseISO } from 'date-fns/parseISO';
import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import FolderPlusIcon from '../icons/FolderPlusIcon';
import ClipboardDocumentCheckIcon from '../icons/ClipboardDocumentCheckIcon';
import ChatBubbleLeftEllipsisIcon from '../icons/ChatBubbleLeftEllipsisIcon';
import DocumentTextIcon from '../icons/DocumentTextIcon';

type ActivityType = 'project_created' | 'task_completed' | 'update_posted' | 'comment_added';

interface ActivityItem {
    type: ActivityType;
    id: string;
    date: Date;
    author: User | null;
    text: React.ReactNode;
}

const ActivityIcon: React.FC<{ type: ActivityType }> = ({ type }) => {
    const commonClass = "w-5 h-5";
    switch(type) {
        case 'project_created': return <FolderPlusIcon className={`${commonClass} text-purple-600`} />;
        case 'task_completed': return <ClipboardDocumentCheckIcon className={`${commonClass} text-green-600`} />;
        case 'update_posted': return <DocumentTextIcon className={`${commonClass} text-indigo-600`} />;
        case 'comment_added': return <ChatBubbleLeftEllipsisIcon className={`${commonClass} text-orange-600`} />;
        default: return null;
    }
}

const UserActivityFeed: React.FC<{ user: User, projects: Project[] }> = ({ user, projects }) => {
    const feedItems = useMemo((): ActivityItem[] => {
        const activities: ActivityItem[] = [];

        projects.forEach(p => {
            // Task completions by this user
            (p.tasks || []).filter(t => t.status === 'Done' && t.assigneeId === user.id).forEach(t => {
                activities.push({
                    type: 'task_completed',
                    id: `task-done-${t.id}`,
                    date: parseISO(t.updatedAt),
                    author: user,
                    text: <>completed task "{t.title}" in <Link to={`/app/projects/${p.id}`} className="font-semibold text-sky-600 hover:underline">{p.name}</Link></>
                });
            });
            // Updates by this user
            (p.updates || []).filter(u => u.authorId === user.id).forEach(u => {
                 activities.push({
                    type: 'update_posted',
                    id: `update-${u.id}`,
                    date: parseISO(u.createdAt),
                    author: user,
                    text: <>posted an update for <Link to={`/app/projects/${p.id}`} className="font-semibold text-sky-600 hover:underline">{p.name}</Link>: <span className="italic">"{u.title}"</span></>
                 });
            });
             // Comments by this user
            (p.tasks || []).flatMap(t => (t.comments || []).map(c => ({...c, task: t}))).filter(c => c.authorId === user.id).forEach(c => {
                 activities.push({
                    type: 'comment_added',
                    id: `comment-${c.id}`,
                    date: parseISO(c.createdAt),
                    author: user,
                    text: <>commented on task "{c.task.title}" in <Link to={`/app/projects/${p.id}`} className="font-semibold text-sky-600 hover:underline">{p.name}</Link></>
                 });
            });
        });

        return activities.sort((a,b) => compareDesc(a.date, b.date)).slice(0, 50); // Limit to last 50 activities

    }, [projects, user]);

    if (feedItems.length === 0) {
        return (
            <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                <p className="text-center py-8 text-sm text-gray-500">No recent activity for this user.</p>
            </div>
        );
    }
    
    return (
        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
             <ul className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {feedItems.map(item => (
                    <li key={item.id} className="flex items-start space-x-3">
                         <div className="mt-1"><ActivityIcon type={item.type} /></div>
                        <div className="flex-grow">
                            <p className="text-sm text-gray-600">
                               <span className="font-semibold text-gray-800">{item.author?.fullName}</span> {item.text}
                            </p>
                            <p className="text-xs text-gray-400 mt-0.5">
                                {formatDistanceToNow(item.date, { addSuffix: true })}
                            </p>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default UserActivityFeed;
