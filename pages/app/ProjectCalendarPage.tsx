
import React, { useState, useEffect, useMemo } from 'react';
import { Project, sanitizeProject, TeamEvent } from '../../components/app/ProjectFormModal';
import {
    format,
    eachDayOfInterval,
    isSameMonth,
    isToday,
    isSameDay,
    endOfMonth,
    endOfWeek,
    addMonths,
} from 'date-fns';
import { startOfMonth } from 'date-fns/startOfMonth';
import { startOfWeek } from 'date-fns/startOfWeek';
import { subMonths } from 'date-fns/subMonths';
import { Link } from 'react-router-dom';
import Button from '../../components/Button';
import ChevronLeftIcon from '../../components/icons/ChevronLeftIcon';
import ChevronRightIcon from '../../components/icons/ChevronRightIcon';
import CloseIcon from '../../components/icons/CloseIcon';
import { getRecurrenceEvents } from '../../utils/eventRecurrence';

// Event types
type CalendarEventType = 'project_start' | 'project_end' | 'task_due' | 'milestone_due' | 'team_event';

interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  type: CalendarEventType;
  projectId: string;
  projectName: string;
}

const eventColors: Record<CalendarEventType, string> = {
  project_start: 'bg-green-500',
  project_end: 'bg-red-500',
  task_due: 'bg-sky-500',
  milestone_due: 'bg-purple-500',
  team_event: 'bg-orange-500',
};

const EventPill: React.FC<{ event: CalendarEvent }> = ({ event }) => (
  <Link to={event.type === 'team_event' ? '/app/team-hub' : `/app/projects/${event.projectId}`}>
    <div
      title={event.title}
      className={`px-2 py-0.5 text-xs text-white rounded-md truncate hover:opacity-80 transition-opacity ${eventColors[event.type]}`}
    >
      {event.title}
    </div>
  </Link>
);


const ProjectCalendarPage: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [projects, setProjects] = useState<Project[]>([]);
  const [teamEvents, setTeamEvents] = useState<TeamEvent[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadData = () => {
    const savedProjects = localStorage.getItem('opaims-projects');
    if (savedProjects) {
        try {
            setProjects(JSON.parse(savedProjects).map(sanitizeProject));
        } catch (e) { console.error("Failed to parse projects for calendar", e); }
    }
    const savedEvents = localStorage.getItem('opaims-events');
    if (savedEvents) {
        try {
            setTeamEvents(JSON.parse(savedEvents));
        } catch (e) { console.error("Failed to parse events for calendar", e); }
    }
  };

  useEffect(() => {
    loadData(); // Initial load

    const handleStorageChange = (e: StorageEvent) => {
        if (e.key === 'opaims-projects' || e.key === 'opaims-events') {
            loadData();
        }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
}, []);

  const start = startOfWeek(startOfMonth(currentDate));
  const end = endOfWeek(endOfMonth(currentDate));

  const calendarEvents = useMemo<CalendarEvent[]>(() => {
    const events: CalendarEvent[] = [];
    projects.forEach(project => {
      // Project start and end dates
      if (project.startDate) {
        events.push({
          id: `${project.id}-start`,
          title: `Start: ${project.name}`,
          date: new Date(project.startDate),
          type: 'project_start',
          projectId: project.id,
          projectName: project.name,
        });
      }
      if (project.endDate) {
        events.push({
          id: `${project.id}-end`,
          title: `End: ${project.name}`,
          date: new Date(project.endDate),
          type: 'project_end',
          projectId: project.id,
          projectName: project.name,
        });
      }
      // Task due dates
      (project.tasks || []).forEach(task => {
        if (task.dueDate) {
          events.push({
            id: task.id,
            title: task.title,
            date: new Date(task.dueDate),
            type: 'task_due',
            projectId: project.id,
            projectName: project.name,
          });
        }
      });
       // Milestone due dates
      (project.milestones || []).forEach(milestone => {
        if (milestone.dueDate) {
          events.push({
            id: milestone.id,
            title: `Milestone: ${milestone.title}`,
            date: new Date(milestone.dueDate),
            type: 'milestone_due',
            projectId: project.id,
            projectName: project.name,
          });
        }
      });
    });
     // Team Events
    teamEvents.forEach(event => {
        const eventOccurrences = getRecurrenceEvents(event, start, end);
        eventOccurrences.forEach(occurrenceDate => {
            events.push({
                id: `${event.id}-${occurrenceDate.toISOString()}`,
                title: `Event: ${event.title}`,
                date: occurrenceDate,
                type: 'team_event',
                projectId: event.projectIds[0] || '',
                projectName: projects.find(p => p.id === event.projectIds[0])?.name || 'General Event',
            });
        });
    });

    return events;
  }, [projects, teamEvents, start, end]);

  const days = eachDayOfInterval({ start, end });

  const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const handleToday = () => setCurrentDate(new Date());

  const handleDayClick = (day: Date) => {
      const eventsOnDay = calendarEvents.filter(event => isSameDay(event.date, day));
      if (eventsOnDay.length > 0) {
        setSelectedDate(day);
        setIsModalOpen(true);
      }
  };
  
  const selectedDateEvents = useMemo(() => {
      if (!selectedDate) return [];
      return calendarEvents.filter(event => isSameDay(event.date, selectedDate));
  }, [selectedDate, calendarEvents]);

  const closeModal = () => {
      setIsModalOpen(false);
      setSelectedDate(null);
  }

  const legendItems = [
      {label: 'Project Start', color: eventColors.project_start},
      {label: 'Project End', color: eventColors.project_end},
      {label: 'Task Due', color: eventColors.task_due},
      {label: 'Milestone Due', color: eventColors.milestone_due},
      {label: 'Team Event', color: eventColors.team_event},
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Project Calendar</h1>
      
      <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md">
        {/* Calendar Header */}
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={handlePrevMonth} aria-label="Previous month">
              <ChevronLeftIcon className="w-5 h-5" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleNextMonth} aria-label="Next month">
              <ChevronRightIcon className="w-5 h-5" />
            </Button>
            <Button variant="secondary" size="sm" onClick={handleToday}>
              Today
            </Button>
          </div>
          <h2 className="text-xl font-semibold text-gray-700">
            {format(currentDate, 'MMMM yyyy')}
          </h2>
          <div className="hidden sm:flex flex-wrap items-center justify-end gap-x-4 gap-y-1">
            {legendItems.map(item => (
                <div key={item.label} className="flex items-center text-xs">
                    <span className={`w-3 h-3 rounded-full mr-1.5 ${item.color}`}></span>
                    {item.label}
                </div>
            ))}
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-px bg-slate-200 border border-slate-200">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="text-center font-semibold text-sm py-2 bg-slate-100 text-gray-600">{day}</div>
          ))}
          {days.map(day => {
            const eventsOnDay = calendarEvents.filter(event => isSameDay(event.date, day));
            return (
              <div
                key={day.toString()}
                onClick={() => handleDayClick(day)}
                className={`p-2 bg-white relative min-h-[120px] transition-colors duration-150 ${!isSameMonth(day, currentDate) ? 'bg-slate-50' : 'hover:bg-sky-50 cursor-pointer'}`}
              >
                <time
                  dateTime={format(day, 'yyyy-MM-dd')}
                  className={`text-sm font-semibold ${isToday(day) ? 'bg-sky-600 text-white rounded-full w-7 h-7 flex items-center justify-center' : ''} ${!isSameMonth(day, currentDate) ? 'text-gray-400' : 'text-gray-800'}`}
                >
                  {format(day, 'd')}
                </time>
                <div className="mt-2 space-y-1">
                    {eventsOnDay.slice(0, 3).map(event => (
                       <EventPill key={event.id} event={event} />
                    ))}
                    {eventsOnDay.length > 3 && (
                        <div className="text-xs text-gray-500 font-medium text-center mt-1">
                            + {eventsOnDay.length - 3} more
                        </div>
                    )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Event Details Modal */}
      {isModalOpen && selectedDate && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
                  <div className="flex justify-between items-center p-4 border-b">
                      <h3 className="text-lg font-semibold">Events on {format(selectedDate, 'PPP')}</h3>
                      <button onClick={closeModal} className="p-1 rounded-md hover:bg-slate-200"><CloseIcon className="w-5 h-5" /></button>
                  </div>
                  <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
                      {selectedDateEvents.map(event => (
                           <Link to={event.type === 'team_event' ? '/app/team-hub' : `/app/projects/${event.projectId}`} key={event.id} className="block p-3 rounded-lg hover:bg-slate-100 border border-slate-200">
                               <div className="flex items-start space-x-3">
                                   <div className={`w-3 h-3 rounded-full mt-1.5 flex-shrink-0 ${eventColors[event.type]}`}></div>
                                   <div>
                                       <p className="font-semibold text-gray-800">{event.title}</p>
                                       <p className="text-xs text-gray-500">Project: {event.projectName}</p>
                                   </div>
                               </div>
                           </Link>
                      ))}
                  </div>
                   <div className="p-4 bg-slate-50 flex justify-end">
                       <Button variant="secondary" onClick={closeModal}>Close</Button>
                   </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default ProjectCalendarPage;
