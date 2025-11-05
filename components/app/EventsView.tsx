import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth, User } from '../../contexts/AuthContext';
import { Project, sanitizeProject, TeamEvent, EventComment } from './ProjectFormModal';
import { useToast } from '../../contexts/ToastContext';
import Button from '../Button';
import PlusIcon from '../icons/PlusIcon';
import EventCard from './EventCard';
import EventFormModal from './EventFormModal';
import { format } from 'date-fns/format';
import { isSameDay } from 'date-fns/isSameDay';
import { startOfToday } from 'date-fns/startOfToday';
import CalendarDaysIcon from '../icons/CalendarDaysIcon';
import { isBefore } from 'date-fns/isBefore';
import { parseISO } from 'date-fns/parseISO';
import EventDetailModal from './EventDetailModal';
import { findNextOccurrence } from '../../utils/eventRecurrence';

const sanitizeEvent = (event: any): TeamEvent => ({
    ...event,
    comments: event.comments || [],
    projectIds: event.projectIds || [],
    attendeeIds: event.attendeeIds || [],
});

export default function EventsView() {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [events, setEvents] = useState<TeamEvent[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [editingEvent, setEditingEvent] = useState<TeamEvent | null>(null);

    const [viewingEvent, setViewingEvent] = useState<{event: TeamEvent, occurrenceDate: Date} | null>(null);

    const loadData = useCallback(() => {
        const savedEvents = localStorage.getItem('opaims-events');
        const savedProjects = localStorage.getItem('opaims-projects');
        const savedUsers = localStorage.getItem('opaims-users');
        
        if (savedEvents) {
            setEvents(JSON.parse(savedEvents).map(sanitizeEvent));
        } else {
            const mockEvent: TeamEvent = {
                id: `event-${Date.now()}`,
                title: 'Weekly Project Sync',
                description: 'Sync up on all active projects and discuss blockers.',
                date: new Date().toISOString().split('T')[0],
                startTime: '10:00',
                endTime: '11:00',
                projectIds: [],
                attendeeIds: [],
                createdBy: user?.id || 'user-amit-dagar',
                createdAt: new Date().toISOString(),
                recurrence: 'weekly',
                location: 'Main Conference Room',
                timeZone: 'Asia/Kolkata',
                comments: []
            };
            setEvents([mockEvent]);
            localStorage.setItem('opaims-events', JSON.stringify([mockEvent]));
        }

        if (savedProjects) setProjects(JSON.parse(savedProjects).map(sanitizeProject));
        if (savedUsers) setUsers(JSON.parse(savedUsers));
    }, [user]);

    useEffect(() => { loadData(); }, [loadData]);
    
    const handleSaveEvent = (eventData: Omit<TeamEvent, 'id'> | TeamEvent) => {
        const isEditing = 'id' in eventData;
        const updatedEvents = isEditing
            ? events.map(e => e.id === eventData.id ? eventData : e)
            : [...events, { ...eventData, id: `evt-${Date.now()}` } as TeamEvent];
        
        setEvents(updatedEvents);
        localStorage.setItem('opaims-events', JSON.stringify(updatedEvents));
        showToast(`Event ${isEditing ? 'updated' : 'created'} successfully!`, 'success');
        setIsFormModalOpen(false);
        setEditingEvent(null);
    };

    const handleDeleteEvent = (eventId: string) => {
        if (window.confirm('Are you sure you want to delete this event and all its recurrences?')) {
            const updatedEvents = events.filter(e => e.id !== eventId);
            setEvents(updatedEvents);
            localStorage.setItem('opaims-events', JSON.stringify(updatedEvents));
            showToast('Event deleted.', 'info');
        }
    };

    const handleSaveComment = (eventId: string, text: string) => {
        if (!user) return;
        const newComment: EventComment = {
            id: `comment-${Date.now()}`,
            authorId: user.id,
            text,
            createdAt: new Date().toISOString(),
        };
        const updatedEvents = events.map(e => {
            if (e.id === eventId) {
                return { ...e, comments: [...(e.comments || []), newComment] };
            }
            return e;
        });
        setEvents(updatedEvents);
        localStorage.setItem('opaims-events', JSON.stringify(updatedEvents));
        if (viewingEvent) {
             setViewingEvent(prev => prev ? { ...prev, event: updatedEvents.find(e => e.id === eventId)! } : null);
        }
    };

    const { upcoming, past } = useMemo(() => {
        const today = startOfToday();
        const allOccurrences: {event: TeamEvent, date: Date}[] = [];
        const endOfSearch = new Date(today.getFullYear() + 1, today.getMonth(), today.getDate());

        events.forEach(event => {
            let next = findNextOccurrence(event, today);
            while(next && isBefore(next, endOfSearch)) {
                allOccurrences.push({ event, date: next });
                if (event.recurrence === 'none') break;
                next = findNextOccurrence(event, new Date(next.getTime() + 86400000)); // Start search from next day
            }
        });

        allOccurrences.sort((a,b) => a.date.getTime() - b.date.getTime() || a.event.startTime.localeCompare(b.event.startTime));
        
        return {
            upcoming: allOccurrences.slice(0, 10), // Limit to next 10 upcoming
            past: events.filter(e => isBefore(parseISO(e.date), today) && e.recurrence === 'none').sort((a,b) => parseISO(b.date).getTime() - parseISO(a.date).getTime()).slice(0, 5) // Limit to 5 past non-recurring
        }
    }, [events]);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">Events</h2>
                <Button variant="secondary" onClick={() => { setEditingEvent(null); setIsFormModalOpen(true); }} leftIcon={<PlusIcon/>}>Create Event</Button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                    <h3 className="font-semibold text-lg text-gray-700 mb-3 flex items-center"><CalendarDaysIcon className="w-5 h-5 mr-2"/>Upcoming Events</h3>
                    <div className="space-y-4">
                        {upcoming.length > 0 ? upcoming.map(({event, date}) => (
                            <EventCard key={`${event.id}-${date.toISOString()}`} event={event} occurrenceDate={date} onEdit={setEditingEvent} onDelete={handleDeleteEvent} onViewDetails={(e, d) => setViewingEvent({event: e, occurrenceDate: d})} allProjects={projects} allUsers={users}/>
                        )) : <p className="text-center py-8 text-gray-500">No upcoming events.</p>}
                    </div>
                </div>
                <div>
                    <h3 className="font-semibold text-lg text-gray-700 mb-3">Past Events</h3>
                    <div className="space-y-4">
                        {past.map(event => (
                            <EventCard key={event.id} event={event} occurrenceDate={parseISO(event.date)} onEdit={setEditingEvent} onDelete={handleDeleteEvent} onViewDetails={(e, d) => setViewingEvent({event: e, occurrenceDate: d})} allProjects={projects} allUsers={users}/>
                        ))}
                    </div>
                </div>
            </div>
            
            {isFormModalOpen && (
                <EventFormModal 
                    isOpen={isFormModalOpen}
                    onClose={() => setIsFormModalOpen(false)}
                    onSave={handleSaveEvent}
                    eventData={editingEvent}
                />
            )}
            {viewingEvent && (
                <EventDetailModal
                    isOpen={!!viewingEvent}
                    onClose={() => setViewingEvent(null)}
                    event={viewingEvent.event}
                    occurrenceDate={viewingEvent.occurrenceDate}
                    allProjects={projects}
                    allUsers={users}
                    onSaveComment={handleSaveComment}
                    currentUser={user}
                />
            )}
        </div>
    );
};
