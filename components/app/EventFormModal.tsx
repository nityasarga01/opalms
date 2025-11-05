
import React, { useState, useEffect, useMemo } from 'react';
import { TeamEvent, Project, sanitizeProject } from './ProjectFormModal';
import { User, useAuth } from '../../contexts/AuthContext';
import Button from '../Button';
import CloseIcon from '../icons/CloseIcon';
import MultiSelectCheckboxList from './MultiSelectCheckboxList';
import { timezones } from '../../utils/timezones';


interface EventFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (eventData: Omit<TeamEvent, 'id'> | TeamEvent) => void;
  eventData?: TeamEvent | null;
}

const EventFormModal: React.FC<EventFormModalProps> = ({ isOpen, onClose, onSave, eventData }) => {
    const { user } = useAuth();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [startTime, setStartTime] = useState('09:00');
    const [endTime, setEndTime] = useState('10:00');
    const [projectIds, setProjectIds] = useState<string[]>([]);
    const [attendeeIds, setAttendeeIds] = useState<string[]>([]);
    const [location, setLocation] = useState('');
    const [timeZone, setTimeZone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone);
    const [recurrence, setRecurrence] = useState<'none' | 'weekly' | 'monthly'>('none');
    
    const [projects, setProjects] = useState<Project[]>([]);
    const [users, setUsers] = useState<User[]>([]);

    useEffect(() => {
        if (isOpen) {
            const savedProjects = localStorage.getItem('opaims-projects');
            const savedUsers = localStorage.getItem('opaims-users');
            if (savedProjects) setProjects(JSON.parse(savedProjects).map(sanitizeProject));
            if (savedUsers) setUsers(JSON.parse(savedUsers));

            if (eventData) {
                setTitle(eventData.title);
                setDescription(eventData.description || '');
                setDate(eventData.date);
                setStartTime(eventData.startTime);
                setEndTime(eventData.endTime);
                setProjectIds(eventData.projectIds || []);
                setAttendeeIds(eventData.attendeeIds || []);
                setLocation(eventData.location || '');
                setTimeZone(eventData.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone);
                setRecurrence(eventData.recurrence || 'none');
            } else {
                setTitle(''); setDescription('');
                setDate(new Date().toISOString().split('T')[0]);
                setStartTime('09:00'); setEndTime('10:00');
                setProjectIds([]); setAttendeeIds([]);
                setLocation(''); setTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
                setRecurrence('none');
            }
        }
    }, [isOpen, eventData]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !user) return;
        
        const dataToSave = { title, description, date, startTime, endTime, projectIds, attendeeIds, location, timeZone, recurrence };

        if (eventData) {
            onSave({ ...eventData, ...dataToSave });
        } else {
            onSave({ ...dataToSave, createdBy: user.id, createdAt: new Date().toISOString(), comments: [] });
        }
    };
    
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-[70] overflow-y-auto">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[95vh] flex flex-col">
                 <div className="flex justify-between items-center p-4 sm:p-6 border-b border-slate-200">
                    <h2 className="text-xl font-bold text-gray-800">{eventData ? 'Edit Event' : 'Create New Event'}</h2>
                    <button onClick={onClose} className="p-1 rounded-md hover:bg-slate-200"><CloseIcon className="w-6 h-6"/></button>
                </div>
                <form id="event-form" onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
                    <div>
                        <label htmlFor="evt-title" className="block text-sm font-medium text-gray-700 mb-1">Title <span className="text-red-500">*</span></label>
                        <input id="evt-title" type="text" value={title} onChange={e => setTitle(e.target.value)} required className="w-full p-2.5 border rounded-md"/>
                    </div>
                     <div>
                        <label htmlFor="evt-desc" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea id="evt-desc" value={description} onChange={e => setDescription(e.target.value)} rows={3} className="w-full p-2.5 border rounded-md"/>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label htmlFor="evt-date" className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                            <input id="evt-date" type="date" value={date} onChange={e => setDate(e.target.value)} required className="w-full p-2.5 border rounded-md"/>
                        </div>
                        <div>
                            <label htmlFor="evt-start" className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                            <input id="evt-start" type="time" value={startTime} onChange={e => setStartTime(e.target.value)} required className="w-full p-2.5 border rounded-md"/>
                        </div>
                        <div>
                            <label htmlFor="evt-end" className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                            <input id="evt-end" type="time" value={endTime} onChange={e => setEndTime(e.target.value)} required className="w-full p-2.5 border rounded-md"/>
                        </div>
                    </div>
                    <div>
                        <label htmlFor="evt-recurrence" className="block text-sm font-medium text-gray-700 mb-1">Recurrence</label>
                        <select id="evt-recurrence" value={recurrence} onChange={e => setRecurrence(e.target.value as any)} className="w-full p-2.5 border rounded-md bg-white">
                            <option value="none">Does not repeat</option>
                            <option value="weekly">Weekly</option>
                            <option value="monthly">Monthly</option>
                        </select>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="evt-location" className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                            <input id="evt-location" type="text" value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g., Conference Room or Online" className="w-full p-2.5 border rounded-md"/>
                        </div>
                        <div>
                            <label htmlFor="evt-tz" className="block text-sm font-medium text-gray-700 mb-1">Time Zone</label>
                            <select id="evt-tz" value={timeZone} onChange={e => setTimeZone(e.target.value)} className="w-full p-2.5 border rounded-md bg-white">
                                {timezones.map(tz => <option key={tz} value={tz}>{tz}</option>)}
                            </select>
                        </div>
                     </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Attendees</label>
                        <MultiSelectCheckboxList items={users.map(u => ({id: u.id, name: u.fullName}))} selectedIds={attendeeIds} onSelectionChange={setAttendeeIds} placeholder="Select attendees..." />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Related Projects</label>
                        <MultiSelectCheckboxList items={projects.map(p => ({id: p.id, name: p.name}))} selectedIds={projectIds} onSelectionChange={setProjectIds} placeholder="Select projects..." />
                    </div>
                </form>
                 <div className="p-4 bg-slate-50 flex justify-end space-x-3 mt-auto">
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="secondary" form="event-form">{eventData ? 'Save Changes' : 'Create Event'}</Button>
                </div>
            </div>
        </div>
    );
};

export default EventFormModal;
