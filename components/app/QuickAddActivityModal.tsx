
import React, { useState, useEffect } from 'react';
import { Project, KpiContribution, Activity, sanitizeProject } from './ProjectFormModal';
import Button from '../Button';
import CloseIcon from '../icons/CloseIcon';
import { useToast } from '../../contexts/ToastContext';

interface QuickAddActivityModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const QuickAddActivityModal: React.FC<QuickAddActivityModalProps> = ({ isOpen, onClose }) => {
    const { showToast } = useToast();
    const [projects, setProjects] = useState<Project[]>([]);
    const [selectedProjectId, setSelectedProjectId] = useState<string>('');

    // Activity form state
    const [title, setTitle] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [beneficiariesReached, setBeneficiariesReached] = useState<string>('');

    useEffect(() => {
        if (isOpen) {
            const savedProjects = JSON.parse(localStorage.getItem('opaims-projects') || '[]');
            setProjects(savedProjects.map(sanitizeProject));
            // Reset form when opened
            setSelectedProjectId('');
            setTitle('');
            setDate(new Date().toISOString().split('T')[0]);
            setBeneficiariesReached('');
        }
    }, [isOpen]);

    const handleSave = () => {
        if (!selectedProjectId) {
            showToast('You must select a project.', 'error');
            return;
        }
        if (!title.trim() || !date) {
            showToast('Title and Date are required.', 'error');
            return;
        }
        
        const currentUser = JSON.parse(localStorage.getItem('opaims-currentUser') || 'null');
        if (!currentUser) {
            showToast('Could not find user. Please log in again.', 'error');
            return;
        }

        const newActivity: Activity = {
            id: `act-${Date.now()}`,
            projectId: selectedProjectId,
            title,
            description: 'Activity logged via quick add.',
            date,
            kpiContributions: [],
            beneficiariesReached: beneficiariesReached ? parseInt(beneficiariesReached, 10) : undefined,
            notes: '',
            createdBy: currentUser.id,
            createdAt: new Date().toISOString(),
            evidenceUrls: [],
        };

        const updatedProjects = projects.map(p => {
            if (p.id === selectedProjectId) {
                return {
                    ...p,
                    activities: [newActivity, ...(p.activities || [])]
                };
            }
            return p;
        });

        localStorage.setItem('opaims-projects', JSON.stringify(updatedProjects));
        window.dispatchEvent(new Event('storage'));
        showToast('Activity logged successfully!', 'success');
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-[70]">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg">
                <div className="flex justify-between items-center p-4 sm:p-6 border-b border-slate-200">
                    <h2 className="text-xl font-bold text-gray-800">Quick Log Activity</h2>
                    <button onClick={onClose} className="p-1 rounded-md hover:bg-slate-200 transition-colors"><CloseIcon className="w-6 h-6 text-gray-600" /></button>
                </div>
                <div className="p-6 space-y-4">
                    <div>
                        <label htmlFor="quick-act-project" className="block text-sm font-medium text-gray-700 mb-1">Project <span className="text-red-500">*</span></label>
                        <select id="quick-act-project" value={selectedProjectId} onChange={e => setSelectedProjectId(e.target.value)} required className="w-full p-2.5 border border-gray-300 rounded-md bg-white">
                            <option value="" disabled>-- Select a Project --</option>
                            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="quick-act-title" className="block text-sm font-medium text-gray-700 mb-1">Activity Title <span className="text-red-500">*</span></label>
                        <input id="quick-act-title" type="text" value={title} onChange={e => setTitle(e.target.value)} required className="w-full p-2.5 border border-gray-300 rounded-md"/>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="quick-act-date" className="block text-sm font-medium text-gray-700 mb-1">Date <span className="text-red-500">*</span></label>
                            <input id="quick-act-date" type="date" value={date} onChange={e => setDate(e.target.value)} required className="w-full p-2.5 border border-gray-300 rounded-md"/>
                        </div>
                         <div>
                            <label htmlFor="quick-act-beneficiaries" className="block text-sm font-medium text-gray-700 mb-1">Beneficiaries</label>
                            <input id="quick-act-beneficiaries" type="number" value={beneficiariesReached} onChange={e => setBeneficiariesReached(e.target.value)} min="0" className="w-full p-2.5 border border-gray-300 rounded-md"/>
                        </div>
                    </div>
                </div>
                <div className="p-4 bg-slate-50 flex justify-end space-x-3">
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button variant="secondary" onClick={handleSave}>Log Activity</Button>
                </div>
            </div>
        </div>
    );
};

export default QuickAddActivityModal;
