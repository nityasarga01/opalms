import React from 'react';
import { TeamEvent } from './ProjectFormModal';
import { User } from '../../contexts/AuthContext';
import Button from '../Button';
import EditIcon from '../icons/EditIcon';
import TrashIcon from '../icons/TrashIcon';
import ProjectsIcon from '../icons/ProjectsIcon';
import AvatarStack from './AvatarStack';
import LocationPinIcon from '../icons/LocationPinIcon';
import RepeatIcon from '../icons/RepeatIcon';

interface EventCardProps {
  event: TeamEvent;
  occurrenceDate: Date;
  onEdit: (event: TeamEvent) => void;
  onDelete: (eventId: string) => void;
  onViewDetails: (event: TeamEvent, occurrenceDate: Date) => void;
  allProjects: { id: string; name: string }[];
  allUsers: User[];
}

const EventCard: React.FC<EventCardProps> = ({ event, occurrenceDate, onEdit, onDelete, onViewDetails, allProjects, allUsers }) => {
  const linkedProjects = React.useMemo(() => {
    return allProjects.filter(p => event.projectIds.includes(p.id));
  }, [allProjects, event.projectIds]);

  const attendees = React.useMemo(() => {
    return allUsers.filter(u => event.attendeeIds.includes(u.id));
  }, [allUsers, event.attendeeIds]);

  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm transition-shadow hover:shadow-md">
      <button onClick={() => onViewDetails(event, occurrenceDate)} className="w-full text-left p-4 focus:outline-none focus:ring-2 focus:ring-sky-300 focus:ring-inset rounded-t-lg">
        <div className="flex justify-between items-start">
            <div className="flex-grow pr-4">
                <p className="font-semibold text-lg text-sky-700">{event.title}</p>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span>{event.startTime} - {event.endTime}</span>
                    {event.recurrence && event.recurrence !== 'none' && (
                        <span className="flex items-center text-gray-500" title={`Repeats ${event.recurrence}`}>
                            <RepeatIcon className="w-4 h-4 mr-1" />
                            <span className="capitalize">{event.recurrence}</span>
                        </span>
                    )}
                </div>
            </div>
            <div className="flex space-x-1 flex-shrink-0" onClick={e => e.stopPropagation()}>
              <Button variant="ghost" size="sm" onClick={() => onEdit(event)} className="p-2" aria-label="Edit event"><EditIcon className="w-4 h-4" /></Button>
              <Button variant="ghost" size="sm" onClick={() => onDelete(event.id)} className="p-2 text-red-500 hover:bg-red-100" aria-label="Delete event"><TrashIcon className="w-4 h-4" /></Button>
            </div>
        </div>

        {event.description && <p className="mt-2 text-sm text-gray-500 line-clamp-2">{event.description}</p>}
        
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {event.location && (
                <div className="flex items-center text-gray-600">
                    <LocationPinIcon className="w-4 h-4 mr-1.5 text-gray-400" />
                    <span>{event.location}</span>
                </div>
            )}
            {attendees.length > 0 && <AvatarStack users={attendees} />}
        </div>
      </button>
      
      {(linkedProjects.length > 0) && (
        <div className="px-4 py-2 border-t bg-slate-50 rounded-b-lg">
           <div className="flex items-center text-xs">
              <ProjectsIcon className="w-4 h-4 mr-1.5 text-gray-400" />
              <span className="text-gray-600 font-medium">Projects: </span>
              <span className="text-gray-500 ml-1 truncate">{linkedProjects.map(p => p.name).join(', ')}</span>
            </div>
        </div>
      )}
    </div>
  );
};

export default EventCard;
