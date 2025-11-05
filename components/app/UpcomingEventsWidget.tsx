
import React, { useState, useEffect, useCallback } from 'react';
import {
    endOfWeek,
    isBefore,
    isToday,
    isTomorrow,
    addDays,
    format,
    startOfToday,
} from 'date-fns';
import CalendarDaysIcon from '../icons/CalendarDaysIcon';
import { TeamEvent } from './ProjectFormModal';
import { findNextOccurrence } from '../../utils/eventRecurrence';
import { Link } from 'react-router-dom';

interface DisplayEvent {
    id: string;
    title: string;
    date: Date;
    startTime: string;
    group: 'Today' | 'Tomorrow' | 'This Week';
}

const UpcomingEventsWidget: React.FC = () => {
    const [events, setEvents] = useState<DisplayEvent[]>([]);

    const loadEvents = useCallback(() => {
        const savedEvents = localStorage.getItem('opaims-events');
        if (!savedEvents) return;
        
        try {
            const parsed: TeamEvent[] = JSON.parse(savedEvents);
            const today = startOfToday();
            const endOfThisWeek = endOfWeek(today, { weekStartsOn: 1 });
            
            const upcoming: DisplayEvent[] = [];

            parsed.forEach(event => {
                let nextOccurrence = findNextOccurrence(event, today);
                while(nextOccurrence && isBefore(nextOccurrence, endOfThisWeek)) {
                    let group: DisplayEvent['group'];
                    if (isToday(nextOccurrence)) {
                        group = 'Today';
                    } else if (isTomorrow(nextOccurrence)) {
                        group = 'Tomorrow';
                    } else {
                        group = 'This Week';
                    }

                    upcoming.push({
                        id: `${event.id}-${nextOccurrence.toISOString()}`,
                        title: event.title,
                        date: nextOccurrence,
                        startTime: event.startTime,
                        group
                    });
                    
                    if (event.recurrence === 'none') break;
                    
                    nextOccurrence = findNextOccurrence(event, addDays(nextOccurrence, 1));
                }
            });
            
            upcoming.sort((a,b) => a.date.getTime() - b.date.getTime() || a.startTime.localeCompare(b.startTime));
            setEvents(upcoming.slice(0, 5)); // Limit to next 5 events
        } catch (e) {
            console.error("Failed to load events for widget", e);
        }
    }, []);

    useEffect(() => {
        loadEvents();
        const handleStorage = (e: StorageEvent) => {
            if (e.key === 'opaims-events') loadEvents();
        };
        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, [loadEvents]);

    return (
        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
            <h2 className="font-semibold text-gray-700 mb-4 text-lg border-b pb-2 flex items-center">
                <CalendarDaysIcon className="w-5 h-5 mr-2 text-gray-400" />
                Upcoming
            </h2>
            {events.length === 0 ? (
                <div className="text-center py-8 text-sm text-gray-500">
                    No events scheduled for this week.
                </div>
            ) : (
                <ul className="space-y-4">
                    {events.map((event, index) => (
                        <li key={event.id} className="flex items-start space-x-3">
                            <div className="flex flex-col items-center">
                                <span className="font-bold text-sky-600">{format(event.date, 'dd')}</span>
                                <span className="text-xs text-gray-500 -mt-1">{format(event.date, 'MMM')}</span>
                            </div>
                            <div className="flex-grow pt-0.5">
                                <p className="font-medium text-gray-800 text-sm">{event.title}</p>
                                <p className="text-xs text-gray-500">
                                    {event.group} at {event.startTime}
                                </p>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
             <div className="mt-4 pt-4 border-t text-center">
                <Link to="/app/team-hub" onClick={() => {
                    // This is a bit of a hack. A better solution would involve a shared state/context for navigation.
                    // For now, this will refresh the page which re-renders TeamHubPage, where we can set the active tab.
                    // Or, we can use a state management library.
                    // A simple workaround is to not use Link and handle navigation programmatically if we pass down a setter function.
                    // But for now, a full link is acceptable.
                }} className="text-sm font-medium text-sky-600 hover:underline">View Full Calendar</Link>
            </div>
        </div>
    );
};

export default UpcomingEventsWidget;
