import React, { useState, useEffect, useMemo } from 'react';
import { Project, Task, Subtask, KpiContribution, sanitizeProject } from './ProjectFormModal';
import { KPI } from './KpiInputGroup';
import { User } from '../../contexts/AuthContext';
import Button from '../Button';
import CloseIcon from '../icons/CloseIcon';
import { useToast } from '../../contexts/ToastContext';
import { suggestSubtasksForTask } from '../../services/geminiService';
import SubtaskItem from './SubtaskItem';
import LightBulbIcon from '../icons/LightBulbIcon';
import PlusIcon from '../icons/PlusIcon';
import DocumentArrowUpIcon from '../icons/DocumentArrowUpIcon';
import MultiSelectCheckboxList from './MultiSelectCheckboxList';

interface QuickAddTaskModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const TASK_CATEGORIES = [
    'Design & Planning',
    'Setup & Procurement',
    'Implementation',
    'M&E and Closure',
    'Administrative',
];

const QuickAddTaskModal: React.FC<QuickAddTaskModalProps> = ({ isOpen, onClose }) => {
    const { showToast } = useToast();
    const [projects, setProjects] = useState<Project[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [selectedProjectId, setSelectedProjectId] = useState<string>('');

    // Form state
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [status, setStatus] = useState<'To Do' | 'In Progress' | 'Done'>('To Do');
    const [category, setCategory] = useState<string>(TASK_CATEGORIES[0]);
    const [assigneeId, setAssigneeId] = useState<string | undefined>(undefined);
    const [dueDate, setDueDate] = useState('');
    const [priority, setPriority] = useState<'Low' | 'Medium' | 'High' | 'Urgent'>('Medium');
    const [subtasks, setSubtasks] = useState<Subtask[]>([]);
    const [dependencyIds, setDependencyIds] = useState<string[]>([]);
    const [evidenceUrl, setEvidenceUrl] = useState('');
    const [kpiContributions, setKpiContributions] = useState<KpiContribution[]>([]);
    const [isSuggestingSubtasks, setIsSuggestingSubtasks] = useState(false);

    const resetForm = () => {
        setSelectedProjectId('');
        setTitle('');
        setDescription('');
        setStatus('To Do');
        setCategory(TASK_CATEGORIES[0]);
        setAssigneeId(undefined);
        setDueDate('');
        setPriority('Medium');
        setSubtasks([]);
        setDependencyIds([]);
        setEvidenceUrl('');
        setKpiContributions([]);
    };

    useEffect(() => {
        if (isOpen) {
            const savedProjects = JSON.parse(localStorage.getItem('opaims-projects') || '[]');
            const savedUsers = JSON.parse(localStorage.getItem('opaims-users') || '[]');
            setProjects(savedProjects.map(sanitizeProject));
            setUsers(savedUsers);
            resetForm();
        }
    }, [isOpen]);

    const selectedProject = useMemo(() => {
        return projects.find(p => p.id === selectedProjectId);
    }, [selectedProjectId, projects]);

    useEffect(() => {
        // Reset dependent fields when project changes
        setAssigneeId(undefined);
        setDependencyIds([]);
        setKpiContributions([]);
    }, [selectedProjectId]);

    const handleSave = () => {
        if (!selectedProjectId) {
            showToast('You must select a project.', 'error');
            return;
        }
        if (!title.trim()) {
            showToast('Task title is required.', 'error');
            return;
        }

        const newTask: Task = {
            id: `task-${Date.now()}`,
            title,
            description,
            status,
            category,
            priority,
            assigneeId,
            dueDate,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            subtasks: subtasks.filter(st => st.title.trim() !== ''),
            dependencyIds,
            evidenceIds: evidenceUrl.trim() ? [evidenceUrl.trim()] : [],
            kpiContributions: kpiContributions.filter(c => c.value > 0),
            comments: [],
        };

        const updatedProjects = projects.map(p => {
            if (p.id === selectedProjectId) {
                return { ...p, tasks: [newTask, ...(p.tasks || [])] };
            }
            return p;
        });

        localStorage.setItem('opaims-projects', JSON.stringify(updatedProjects));
        window.dispatchEvent(new Event('storage'));
        showToast('Task added successfully!', 'success');
        onClose();
    };

    const handleSubtaskChange = (updatedSubtask: Subtask) => { setSubtasks(subtasks.map(st => st.id === updatedSubtask.id ? updatedSubtask : st)); };
    const handleAddSubtask = () => { setSubtasks([...subtasks, { id: `sub-${Date.now()}`, title: '', isCompleted: false }]); };
    const handleRemoveSubtask = (id: string) => { setSubtasks(subtasks.filter(st => st.id !== id)); };
    const handleSuggestSubtasks = async () => {
        if (!title.trim()) { showToast("Please enter a task title first to get suggestions.", 'info'); return; }
        setIsSuggestingSubtasks(true);
        try {
            const suggestions = await suggestSubtasksForTask(title);
            const newSubtasks = suggestions.map(s => ({ id: `sub-${Date.now()}-${Math.random()}`, title: s, isCompleted: false }));
            setSubtasks(prev => [...prev, ...newSubtasks]);
        } catch (error) { showToast("Could not generate subtask suggestions.", 'error'); } 
        finally { setIsSuggestingSubtasks(false); }
    };
    const handleKpiLinkToggle = (kpiId: string) => {
        setKpiContributions(prev => prev.some(c => c.kpiId === kpiId) ? prev.filter(c => c.kpiId !== kpiId) : [...prev, { kpiId, value: 0 }]);
    };
    const handleKpiValueChange = (kpiId: string, value: number) => {
        setKpiContributions(prev => prev.map(c => c.kpiId === kpiId ? { ...c, value } : c));
    };

    if (!isOpen) return null;
    
    const availableAssignees = users.filter(u => selectedProject?.ownerId === u.id || (selectedProject?.teamMemberIds || []).includes(u.id));

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-[70] overflow-y-auto">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[95vh] flex flex-col">
                <div className="flex justify-between items-center p-4 sm:p-6 border-b border-slate-200 sticky top-0 bg-slate-50 z-10 rounded-t-lg">
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Create New Task</h2>
                    <button onClick={onClose} className="p-1 rounded-md hover:bg-slate-200 transition-colors"><CloseIcon className="w-6 h-6 text-gray-600" /></button>
                </div>

                <form id="quick-add-task-form" onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-grow">
                    <div>
                        <label htmlFor="quick-task-project" className="block text-sm font-medium text-gray-700 mb-1">Project <span className="text-red-500">*</span></label>
                        <select id="quick-task-project" value={selectedProjectId} onChange={e => setSelectedProjectId(e.target.value)} required className="w-full p-2.5 border border-gray-300 rounded-md bg-white">
                            <option value="" disabled>-- Select a Project --</option>
                            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>

                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="quick-task-status" className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                            <select
                                id="quick-task-status"
                                value={status}
                                onChange={(e) => setStatus(e.target.value as 'To Do' | 'In Progress' | 'Done')}
                                className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-sky-500 sm:text-sm bg-white"
                            >
                                <option>To Do</option>
                                <option>In Progress</option>
                                <option>Done</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="quick-task-category" className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                            <select
                                id="quick-task-category"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-sky-500 sm:text-sm bg-white"
                            >
                                {TASK_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label htmlFor="taskTitle" className="block text-sm font-medium text-gray-700 mb-1">Title <span className="text-red-500">*</span></label>
                        <input id="taskTitle" type="text" value={title} onChange={(e) => setTitle(e.target.value)} required className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-sky-500 sm:text-sm"/>
                    </div>

                    <div>
                        <label htmlFor="taskDescription" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea id="taskDescription" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-sky-500 sm:text-sm"/>
                    </div>
                    
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label htmlFor="assigneeId" className="block text-sm font-medium text-gray-700 mb-1">Assignee</label>
                            <select id="assigneeId" value={assigneeId || ''} onChange={(e) => setAssigneeId(e.target.value || undefined)} disabled={!selectedProjectId} className="mt-1 block w-full px-3 py-2.5 border rounded-md bg-white disabled:bg-slate-100">
                                <option value="">-- Unassigned --</option>
                                {availableAssignees.map(u => <option key={u.id} value={u.id}>{u.fullName}</option>)}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                            <input id="dueDate" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="mt-1 block w-full px-3 py-2.5 border rounded-md"/>
                        </div>
                        <div>
                            <label htmlFor="taskPriority" className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                            <select id="taskPriority" value={priority} onChange={(e) => setPriority(e.target.value as any)} className="mt-1 block w-full px-3 py-2.5 border rounded-md bg-white">
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                                <option value="Urgent">Urgent</option>
                            </select>
                        </div>
                    </div>

                     <div>
                        <label htmlFor="dependencies" className="block text-sm font-medium text-gray-700 mb-1">This task depends on</label>
                        <MultiSelectCheckboxList
                            items={selectedProject?.tasks.map(t => ({ id: t.id, name: t.title })) || []}
                            selectedIds={dependencyIds}
                            onSelectionChange={setDependencyIds}
                            placeholder="Select dependencies..."
                        />
                    </div>

                    <div className="pt-2">
                        <label htmlFor="evidenceUrl" className="block text-sm font-medium text-gray-700 mb-1">Link Evidence (Optional)</label>
                        <div className="relative">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <DocumentArrowUpIcon className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                id="evidenceUrl"
                                type="url"
                                value={evidenceUrl}
                                onChange={(e) => setEvidenceUrl(e.target.value)}
                                className="mt-1 block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
                                placeholder="https://example.com/proof.pdf"
                            />
                        </div>
                    </div>
                    
                    <div className="pt-2">
                        <h3 className="text-lg font-semibold text-gray-700 mb-3 border-t border-slate-200 pt-4">KPI Contributions on Completion</h3>
                        <div className="space-y-3 p-3 border rounded-md bg-slate-50 max-h-40 overflow-y-auto">
                            {!selectedProject && <p className="text-sm text-center text-gray-500 py-4">Select a project to see KPIs.</p>}
                            {selectedProject && (selectedProject.kpis.length > 0 ? selectedProject.kpis.map(kpi => {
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
                    
                    <div className="pt-2">
                        <div className="flex justify-between items-center mb-3 border-t border-slate-200 pt-4">
                            <h3 className="text-lg font-semibold text-gray-700">Sub-tasks / Checklist</h3>
                            <Button type="button" variant="ghost" size="sm" onClick={handleSuggestSubtasks} disabled={isSuggestingSubtasks || !title.trim()} leftIcon={<LightBulbIcon className="w-4 h-4" />} className="text-xs">
                                {isSuggestingSubtasks ? 'Thinking...' : 'AI Suggest Sub-tasks'}
                            </Button>
                        </div>
                        <div className="space-y-2">
                            {subtasks.map((st) => <SubtaskItem key={st.id} subtask={st} onChange={handleSubtaskChange} onRemove={handleRemoveSubtask} />)}
                        </div>
                        <Button type="button" variant="outline" size="sm" onClick={handleAddSubtask} leftIcon={<PlusIcon className="w-4 h-4" />} className="mt-3 text-sm">Add sub-task</Button>
                    </div>

                </form>
                <div className="p-4 sm:p-6 border-t border-slate-200 flex justify-end space-x-3 sticky bottom-0 bg-slate-50 z-10 rounded-b-lg">
                    <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="secondary" form="quick-add-task-form">Create Task</Button>
                </div>
            </div>
        </div>
    );
};

export default QuickAddTaskModal;