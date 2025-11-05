
import React, { useState, useEffect, useMemo } from 'react';
import { Project, KpiContribution, Activity, sanitizeProject } from './ProjectFormModal';
import Button from '../Button';
import CloseIcon from '../icons/CloseIcon';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';

interface ActivityLogModalProps {
    isOpen: boolean;
    onClose: () => void;
    // onSave is no longer needed from props, it will be handled internally
    onSave?: (activityData: Partial<Activity>, projectId: string) => void;
    project?: Project;
    activityData?: Activity | null;
    allProjects?: Project[];
}

const ActivityLogModal: React.FC<ActivityLogModalProps> = ({ isOpen, onClose, project, activityData }) => {
    const { showToast } = useToast();
    const { user } = useAuth();
    const [allProjects, setAllProjects] = useState<Project[]>([]);
    const [selectedProjectId, setSelectedProjectId] = useState<string>('');
    
    // Form state
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [taskId, setTaskId] = useState<string | undefined>(undefined);
    const [kpiContributions, setKpiContributions] = useState<KpiContribution[]>([]);
    const [beneficiariesReached, setBeneficiariesReached] = useState<string>('');
    const [notes, setNotes] = useState('');

    const isEditing = !!activityData;

    useEffect(() => {
        if (isOpen) {
            const savedProjects = JSON.parse(localStorage.getItem('opaims-projects') || '[]');
            setAllProjects(savedProjects.map(sanitizeProject));
            
            if (activityData) { // Editing existing activity
                setTitle(activityData.title);
                setDescription(activityData.description || '');
                setDate(activityData.date);
                setTaskId(activityData.taskId);
                setKpiContributions(activityData.kpiContributions || []);
                setBeneficiariesReached(activityData.beneficiariesReached?.toString() || '');
                setNotes(activityData.notes || '');
                setSelectedProjectId(activityData.projectId);
            } else if (project) { // Creating from project detail page
                setSelectedProjectId(project.id);
                setTitle(''); setDescription(''); setDate(new Date().toISOString().split('T')[0]);
                setTaskId(undefined); setKpiContributions([]); setBeneficiariesReached(''); setNotes('');
            } else { // Creating from global navbar
                setSelectedProjectId('');
                setTitle(''); setDescription(''); setDate(new Date().toISOString().split('T')[0]);
                setTaskId(undefined); setKpiContributions([]); setBeneficiariesReached(''); setNotes('');
            }
        }
    }, [isOpen, activityData, project]);

    const currentProject = useMemo(() => {
        return allProjects.find(p => p.id === selectedProjectId);
    }, [allProjects, selectedProjectId]);
    
    const handleInternalSave = () => {
        if (!currentProject || !user) {
             showToast('Please select a project and ensure you are logged in.', 'error');
             return;
        }

        const activityPayload: Partial<Activity> = {
            id: activityData?.id,
            title,
            description,
            date,
            taskId,
            kpiContributions: kpiContributions.filter(c => c.value > 0),
            beneficiariesReached: beneficiariesReached ? parseInt(beneficiariesReached, 10) : undefined,
            notes,
        };

        let updatedActivities;
        if (isEditing) {
            updatedActivities = currentProject.activities.map(act => act.id === activityPayload.id ? { ...act, ...activityPayload } as Activity : act);
        } else {
            const newActivity: Activity = {
                ...activityPayload,
                id: `act-${Date.now()}`,
                projectId: currentProject.id,
                createdBy: user.id,
                createdAt: new Date().toISOString(),
                evidenceUrls: [],
            } as Activity;
            updatedActivities = [newActivity, ...(currentProject.activities || [])];
        }

        const updatedProjects = allProjects.map(p => p.id === currentProject.id ? { ...p, activities: updatedActivities } : p);
        
        localStorage.setItem('opaims-projects', JSON.stringify(updatedProjects));
        window.dispatchEvent(new Event('storage'));
        showToast(`Activity ${isEditing ? 'updated' : 'logged'} successfully!`, 'success');
        onClose();
    };


    const handleKpiLinkToggle = (kpiId: string) => {
        setKpiContributions(prev => prev.some(c => c.kpiId === kpiId) ? prev.filter(c => c.kpiId !== kpiId) : [...prev, { kpiId, value: 0 }]);
    };
    const handleKpiValueChange = (kpiId: string, value: number) => {
        setKpiContributions(prev => prev.map(c => c.kpiId === kpiId ? { ...c, value } : c));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !date) {
            alert('Title and Date are required.');
            return;
        }
        handleInternalSave();
    };
    
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-[60] overflow-y-auto">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[95vh] flex flex-col">
                <div className="flex justify-between items-center p-4 sm:p-6 border-b border-slate-200 sticky top-0 bg-slate-50 z-10 rounded-t-lg">
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-800">{isEditing ? 'Edit Field Activity' : 'Log New Field Activity'}</h2>
                    <button onClick={onClose} className="p-1 rounded-md hover:bg-slate-200 transition-colors">
                        <CloseIcon className="w-6 h-6 text-gray-600" />
                    </button>
                </div>
                <form id="activity-form" onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-grow">
                    {!project && (
                        <div>
                            <label htmlFor="act-project" className="block text-sm font-medium text-gray-700 mb-1">Project <span className="text-red-500">*</span></label>
                            <select id="act-project" value={selectedProjectId} onChange={e => setSelectedProjectId(e.target.value)} required disabled={isEditing} className="w-full p-2.5 border border-gray-300 rounded-md bg-white disabled:bg-slate-100">
                                <option value="" disabled>-- Select a Project --</option>
                                {allProjects.map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                        </div>
                    )}
                    <div>
                        <label htmlFor="act-title" className="block text-sm font-medium text-gray-700 mb-1">Activity Title <span className="text-red-500">*</span></label>
                        <input id="act-title" type="text" value={title} onChange={e => setTitle(e.target.value)} required className="w-full p-2 border border-gray-300 rounded-md"/>
                    </div>
                     <div>
                        <label htmlFor="act-desc" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea id="act-desc" value={description} onChange={e => setDescription(e.target.value)} rows={3} className="w-full p-2 border border-gray-300 rounded-md"/>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="act-date" className="block text-sm font-medium text-gray-700 mb-1">Date of Activity <span className="text-red-500">*</span></label>
                            <input id="act-date" type="date" value={date} onChange={e => setDate(e.target.value)} required className="w-full p-2 border border-gray-300 rounded-md"/>
                        </div>
                        <div>
                            <label htmlFor="act-beneficiaries" className="block text-sm font-medium text-gray-700 mb-1">Beneficiaries Reached</label>
                            <input id="act-beneficiaries" type="number" value={beneficiariesReached} onChange={e => setBeneficiariesReached(e.target.value)} min="0" className="w-full p-2 border border-gray-300 rounded-md"/>
                        </div>
                    </div>
                    <div>
                        <label htmlFor="act-task" className="block text-sm font-medium text-gray-700 mb-1">Link to Task (Optional)</label>
                        <select id="act-task" value={taskId || ''} onChange={e => setTaskId(e.target.value || undefined)} disabled={!currentProject} className="w-full p-2 border border-gray-300 rounded-md bg-white disabled:bg-slate-100">
                            <option value="">-- No specific task --</option>
                            {(currentProject?.tasks || []).map(task => (
                                <option key={task.id} value={task.id}>{task.title}</option>
                            ))}
                        </select>
                    </div>
                    <div className="pt-2">
                        <h3 className="text-lg font-semibold text-gray-700 mb-3 border-t border-slate-200 pt-4">Record KPI Contributions</h3>
                        <div className="space-y-3 p-3 border rounded-md bg-slate-50">
                            {!currentProject ? <p className="text-sm text-center text-gray-500 py-4">Select a project to see KPIs.</p> : (currentProject.kpis.length > 0 ? currentProject.kpis.map(kpi => {
                                const contribution = kpiContributions.find(c => c.kpiId === kpi.id);
                                const isLinked = !!contribution;
                                return (
                                <div key={kpi.id} className="p-3 rounded-md bg-white border border-slate-200">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2 items-center">
                                    <div className="flex items-center">
                                        <input type="checkbox" id={`kpi-link-${kpi.id}`} checked={isLinked} onChange={() => handleKpiLinkToggle(kpi.id)} className="h-4 w-4 rounded border-gray-300 text-sky-600 focus:ring-sky-500"/>
                                        <label htmlFor={`kpi-link-${kpi.id}`} className="ml-2 text-sm text-gray-800">{kpi.name}</label>
                                    </div>
                                    {isLinked && (
                                        <div>
                                        <label htmlFor={`kpi-value-${kpi.id}`} className="block text-xs font-medium text-gray-600 mb-0.5">Contribution Value ({kpi.unit})</label>
                                        <input type="number" id={`kpi-value-${kpi.id}`} value={contribution?.value || ''} onChange={e => handleKpiValueChange(kpi.id, parseFloat(e.target.value) || 0)} className="w-full text-sm mt-1 px-2.5 py-1.5 border border-gray-300 rounded-md" placeholder="e.g., 50"/>
                                        </div>
                                    )}
                                    </div>
                                </div>
                                )
                            }) : <p className="text-sm text-center text-gray-500 py-4">No KPIs in this project to link to.</p>)}
                        </div>
                    </div>
                    <div>
                        <label htmlFor="act-notes" className="block text-sm font-medium text-gray-700 mb-1">Notes / Observations</label>
                        <textarea id="act-notes" value={notes} onChange={e => setNotes(e.target.value)} rows={3} className="w-full p-2 border border-gray-300 rounded-md"/>
                    </div>
                </form>
                <div className="p-4 sm:p-6 border-t border-slate-200 flex justify-end space-x-3 sticky bottom-0 bg-slate-50 z-10 rounded-b-lg">
                    <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="secondary" form="activity-form">
                        {isEditing ? 'Save Changes' : 'Log Activity'}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default ActivityLogModal;