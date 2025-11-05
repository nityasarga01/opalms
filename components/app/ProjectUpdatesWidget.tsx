import React from 'react';
import { Project, ProjectUpdate } from './ProjectFormModal';
import { User } from '../../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { parseISO } from 'date-fns/parseISO';
import Avatar from './Avatar';
import Button from '../Button';
import PlusIcon from '../icons/PlusIcon';
import DocumentTextIcon from '../icons/DocumentTextIcon';

const moodClasses = {
    'On Track': { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-400' },
    'At Risk': { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-400' },
    'Off Track': { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-400' },
};

interface ProjectUpdatesWidgetProps {
    project: Project;
    users: User[];
    onPostUpdate: () => void;
}

const ProjectUpdatesWidget: React.FC<ProjectUpdatesWidgetProps> = ({ project, users, onPostUpdate }) => {
    const updates = (project.updates || []).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return (
        <div className="bg-white p-5 rounded-lg shadow-sm border border-slate-200">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-gray-700 flex items-center text-lg">
                    <DocumentTextIcon className="w-5 h-5 mr-2" /> Project Updates
                </h3>
                <Button size="sm" variant="outline" onClick={onPostUpdate} leftIcon={<PlusIcon className="w-4 h-4" />}>
                    Post Update
                </Button>
            </div>
            <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
                {updates.length === 0 ? (
                    <p className="text-center text-sm text-gray-500 py-6">No updates have been posted for this project yet.</p>
                ) : (
                    updates.map(update => {
                        const author = users.find(u => u.id === update.authorId);
                        const moodStyle = moodClasses[update.mood];
                        return (
                            <div key={update.id} className={`p-3 rounded-lg border-l-4 ${moodStyle.bg} ${moodStyle.border}`}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                        <Avatar name={author?.fullName || '?'} imageUrl={author?.avatarUrl} className="w-6 h-6 text-xs" />
                                        <span className="text-sm font-semibold text-gray-800">{author?.fullName || 'Unknown'}</span>
                                        <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${moodStyle.bg} ${moodStyle.text}`}>{update.mood}</span>
                                    </div>
                                    <span className="text-xs text-gray-500">{formatDistanceToNow(parseISO(update.createdAt), { addSuffix: true })}</span>
                                </div>
                                <h4 className="font-semibold text-gray-900 mt-2">{update.title}</h4>
                                <p className="text-sm text-gray-600 mt-1">{update.summary}</p>
                            </div>
                        )
                    })
                )}
            </div>
        </div>
    );
};

export default ProjectUpdatesWidget;