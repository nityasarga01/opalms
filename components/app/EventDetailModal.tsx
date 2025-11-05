

import React, { useState, useMemo } from 'react';
import { TeamEvent, Project, EventComment } from './ProjectFormModal';
import { User, UserRole } from '../../contexts/AuthContext';
import Button from '../Button';
import CloseIcon from '../icons/CloseIcon';
import Avatar from './Avatar';
import ProjectsIcon from '../icons/ProjectsIcon';
import { format, formatDistanceToNow } from 'date-fns';
import ChatBubbleLeftIcon from '../icons/ChatBubbleLeftIcon';
import PaperAirplaneIcon from '../icons/PaperAirplaneIcon';
import UsersIcon from '../icons/UsersIcon';

interface EventDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    event: TeamEvent;
    occurrenceDate: Date;
    allProjects: Project[];
    allUsers: User[];
    onSaveComment: (eventId: string, text: string) => void;
    currentUser: User | null;
}

const formatRoleName = (role: UserRole) => {
    if (role === 'ngo_admin') return 'Organization Admin';
    return role.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
};


const EventDetailModal: React.FC<EventDetailModalProps> = ({
    isOpen,
    onClose,
    event,
    occurrenceDate,
    allProjects,
    allUsers,
    onSaveComment,
    currentUser,
}) => {
    const [newComment, setNewComment] = useState('');

    const linkedProjects = useMemo(() => {
        return allProjects.filter(p => event.projectIds.includes(p.id));
    }, [allProjects, event.projectIds]);

    const attendees = useMemo(() => {
        return allUsers.filter(u => event.attendeeIds.includes(u.id));
    }, [allUsers, event.attendeeIds]);

    const handleCommentSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim()) return;
        onSaveComment(event.id, newComment);
        setNewComment('');
    };
    
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-[80]">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center p-4 border-b">
                    <h2 className="text-xl font-bold text-gray-800">{event.title}</h2>
                    <button onClick={onClose} className="p-1 rounded-md hover:bg-slate-200">
                        <CloseIcon className="w-6 h-6 text-gray-600" />
                    </button>
                </div>

                <div className="p-6 space-y-6 overflow-y-auto">
                    {/* Event Info Section */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <h3 className="font-semibold text-gray-700 mb-2">Details</h3>
                            <div className="space-y-2 text-sm">
                                <p><strong>Date:</strong> {format(occurrenceDate, 'PPPP')}</p>
                                <p><strong>Time:</strong> {event.startTime} - {event.endTime} ({event.timeZone})</p>
                                {event.location && <p><strong>Location:</strong> {event.location}</p>}
                                {event.recurrence && event.recurrence !== 'none' && <p className="capitalize"><strong>Repeats:</strong> {event.recurrence}</p>}
                            </div>
                            {event.description && <p className="mt-4 text-sm text-gray-600 bg-slate-50 p-3 rounded-md">{event.description}</p>}
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-700 mb-2">People & Projects</h3>
                             <div className="space-y-4 text-sm">
                                {attendees.length > 0 && (
                                    <div>
                                        <h4 className="font-medium mb-2 flex items-center text-gray-600">
                                            <UsersIcon className="w-5 h-5 mr-2 text-gray-400"/>
                                            Attendees ({attendees.length})
                                        </h4>
                                        <div className="space-y-2 max-h-48 overflow-y-auto pr-2 border rounded-md p-2 bg-slate-50">
                                            {attendees.map(attendee => (
                                                <div key={attendee.id} className="flex items-center space-x-3 p-1 rounded-md hover:bg-slate-100">
                                                    <Avatar name={attendee.fullName} imageUrl={attendee.avatarUrl} className="w-8 h-8 flex-shrink-0" />
                                                    <div className="flex-grow">
                                                        <p className="text-sm font-semibold text-gray-800">{attendee.fullName}</p>
                                                        <p className="text-xs text-gray-500 capitalize">{formatRoleName(attendee.role)}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                 {linkedProjects.length > 0 && (
                                    <div>
                                        <p className="font-medium mb-1 flex items-center"><ProjectsIcon className="w-4 h-4 mr-2" />Linked Projects</p>
                                        <ul className="list-disc list-inside text-sky-700">
                                            {linkedProjects.map(p => <li key={p.id}>{p.name}</li>)}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    
                    {/* Comments Section */}
                    <div>
                        <h3 className="font-semibold text-gray-700 mb-3 border-t pt-4 flex items-center"><ChatBubbleLeftIcon className="w-5 h-5 mr-2" />Discussion</h3>
                        <div className="space-y-4">
                           {/* List existing comments */}
                            <div className="max-h-48 overflow-y-auto space-y-3 pr-2">
                                {(event.comments || []).length === 0 && <p className="text-sm text-center text-gray-500 py-4">No comments yet.</p>}
                                {(event.comments || []).map(comment => {
                                    const author = allUsers.find(u => u.id === comment.authorId);
                                    return (
                                        <div key={comment.id} className="flex items-start space-x-3">
                                            <Avatar name={author?.fullName || '?'} imageUrl={author?.avatarUrl} className="w-8 h-8 flex-shrink-0 text-xs" />
                                            <div className="bg-slate-100 p-3 rounded-lg flex-grow">
                                                <div className="flex justify-between items-baseline">
                                                    <p className="font-semibold text-sm text-gray-800">{author?.fullName || 'Unknown User'}</p>
                                                    <p className="text-xs text-gray-400">{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</p>
                                                </div>
                                                <p className="text-sm text-gray-700 mt-1">{comment.text}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* New comment form */}
                            {currentUser && (
                                <form onSubmit={handleCommentSubmit} className="flex items-start space-x-3 pt-4 border-t">
                                    <Avatar name={currentUser.fullName} imageUrl={currentUser.avatarUrl} className="w-8 h-8 flex-shrink-0 text-xs" />
                                    <div className="flex-grow relative">
                                        <textarea
                                            value={newComment}
                                            onChange={e => setNewComment(e.target.value)}
                                            placeholder="Add a comment..."
                                            rows={2}
                                            className="w-full p-2 pr-12 border border-gray-300 rounded-md focus:ring-1 focus:ring-sky-500"
                                        />
                                        <button type="submit" disabled={!newComment.trim()} className="absolute right-2 bottom-2 p-1.5 rounded-full bg-sky-600 text-white disabled:bg-gray-300 hover:bg-sky-700">
                                            <PaperAirplaneIcon className="w-4 h-4" />
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                </div>

                <div className="p-4 bg-slate-50 flex justify-end mt-auto">
                    <Button variant="secondary" onClick={onClose}>Close</Button>
                </div>
            </div>
        </div>
    );
};

export default EventDetailModal;