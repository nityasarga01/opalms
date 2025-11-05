import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { MOU, MOUDDeliverable, Project } from './ProjectFormModal';
import { extractMOUDetailsFromText } from '../../services/geminiService';
import Button from '../Button';
import CloseIcon from '../icons/CloseIcon';
import DeliverableInput from './DeliverableInput';
import LightBulbIcon from '../icons/LightBulbIcon';
import UploadIcon from '../icons/UploadIcon';
import LoadingSpinner from './LoadingSpinner';
import { useToast } from '../../contexts/ToastContext';
import MultiSelectCheckboxList from './MultiSelectCheckboxList';

interface MOUAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (mou: Omit<MOU, 'id'>, assignedProjectIds: string[]) => void;
  allProjects: Project[];
}

const initialDeliverable: MOUDDeliverable = { id: `d-new-${Date.now()}`, title: '', description: '' };

const MOUAnalysisModal: React.FC<MOUAnalysisModalProps> = ({ isOpen, onClose, onSave, allProjects }) => {
    const { showToast } = useToast();
    const [view, setView] = useState<'input' | 'review'>('input');
    const [inputText, setInputText] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    
    // Form state
    const [title, setTitle] = useState('');
    const [partnerName, setPartnerName] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [status, setStatus] = useState<'Active' | 'Completed' | 'Expired'>('Active');
    const [deliverables, setDeliverables] = useState<MOUDDeliverable[]>([]);
    const [assignedProjectIds, setAssignedProjectIds] = useState<string[]>([]);
    
    const resetForm = useCallback(() => {
        setTitle('');
        setPartnerName('');
        setStartDate('');
        setEndDate('');
        setStatus('Active');
        setDeliverables([]);
        setAssignedProjectIds([]);
    }, []);

    useEffect(() => {
        if (isOpen) {
            setView('input');
            setInputText('');
            resetForm();
        }
    }, [isOpen, resetForm]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 8 * 1024 * 1024) {
                showToast('File size should not exceed 8MB.', 'error');
                return;
            }
            const reader = new FileReader();
            reader.onload = (event) => {
                setInputText(event.target?.result as string);
            };
            reader.readAsText(file);
        }
    };
    
    const handleAnalyze = async () => {
        if (!inputText.trim()) {
            showToast('Please upload a file or paste text to analyze.', 'error');
            return;
        }
        setIsAnalyzing(true);
        try {
            const extracted = await extractMOUDetailsFromText(inputText);
            setTitle(extracted.title || '');
            setPartnerName(extracted.partnerName || '');
            setStartDate(extracted.startDate || '');
            setEndDate(extracted.endDate || '');
            setDeliverables(extracted.deliverables || [initialDeliverable]);
            setView('review');
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'An error occurred during analysis.', 'error');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleAddDeliverable = () => {
        setDeliverables([...deliverables, { ...initialDeliverable, id: `d-new-${Date.now()}` }]);
    };
    
    const handleRemoveDeliverable = (id: string) => {
        setDeliverables(deliverables.filter(d => d.id !== id));
    };

    const handleDeliverableChange = (id: string, updatedValues: Partial<MOUDDeliverable>) => {
        setDeliverables(deliverables.map(d => (d.id === id ? { ...d, ...updatedValues } : d)));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const finalDeliverables = deliverables.filter(d => d.title.trim() !== '');
        if (!title.trim() || !partnerName.trim() || !startDate || !endDate) {
            showToast('Title, Partner Name, Start Date and End Date are required.', 'error');
            return;
        }
        const mouData = { title, partnerName, startDate, endDate, status, deliverables: finalDeliverables, documentUrl: '' };
        onSave(mouData, assignedProjectIds);
        onClose();
    };
    
    const availableProjects = useMemo(() => {
        return allProjects.filter(p => !p.mouId).map(p => ({ id: p.id, name: p.name }));
    }, [allProjects]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-3xl max-h-[95vh] flex flex-col">
                <div className="flex justify-between items-center p-4 sm:p-6 border-b border-slate-200">
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Analyze & Create MOU</h2>
                    <button onClick={onClose} className="p-1 rounded-md hover:bg-slate-200 transition-colors"><CloseIcon className="w-6 h-6 text-gray-600" /></button>
                </div>

                {view === 'input' && (
                    <div className="p-6 space-y-4 overflow-y-auto">
                        <h3 className="font-semibold text-lg text-gray-700">1. Provide MOU Content</h3>
                        <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center">
                            <UploadIcon className="mx-auto h-12 w-12 text-gray-400" />
                            <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-sky-600 hover:text-sky-500 focus-within:outline-none">
                                <span>Upload a document</span>
                                <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept=".txt, .md, .html" />
                            </label>
                            <p className="text-xs text-gray-500">TXT, MD, HTML up to 8MB</p>
                        </div>
                        <div className="flex items-center text-sm text-gray-400">
                            <span className="flex-grow border-t"></span><span className="mx-4 flex-shrink-0">OR</span><span className="flex-grow border-t"></span>
                        </div>
                        <div>
                            <label htmlFor="mouText" className="block text-sm font-medium text-gray-700 mb-1">Paste MOU Text</label>
                            <textarea id="mouText" rows={10} value={inputText} onChange={e => setInputText(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md" placeholder="Paste the full text of your MOU here..."></textarea>
                        </div>
                        <div className="pt-4 flex justify-end">
                            <Button size="lg" variant="secondary" onClick={handleAnalyze} disabled={isAnalyzing} leftIcon={isAnalyzing ? null : <LightBulbIcon />}>
                                {isAnalyzing ? <LoadingSpinner size="sm" text="Analyzing..." /> : 'Analyze with AI'}
                            </Button>
                        </div>
                    </div>
                )}
                
                {view === 'review' && (
                    <>
                    <form id="mou-form-review" onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-grow">
                        <div>
                            <h3 className="font-semibold text-lg text-gray-700">2. Review & Confirm Details</h3>
                            <p className="text-sm text-gray-500">AI has extracted the following information. Please review and edit as needed.</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="mouTitle" className="block text-sm font-medium text-gray-700 mb-1">MOU Title <span className="text-red-500">*</span></label>
                                <input type="text" id="mouTitle" value={title} onChange={e => setTitle(e.target.value)} required className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-sky-500 sm:text-sm" />
                            </div>
                            <div>
                                <label htmlFor="partnerName" className="block text-sm font-medium text-gray-700 mb-1">Partner Name <span className="text-red-500">*</span></label>
                                <input type="text" id="partnerName" value={partnerName} onChange={e => setPartnerName(e.target.value)} required className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-sky-500 sm:text-sm" />
                            </div>
                            <div>
                                <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">Start Date <span className="text-red-500">*</span></label>
                                <input type="date" id="startDate" value={startDate} onChange={e => setStartDate(e.target.value)} required className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-sky-500 sm:text-sm" />
                            </div>
                             <div>
                                <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-1">End Date <span className="text-red-500">*</span></label>
                                <input type="date" id="endDate" value={endDate} onChange={e => setEndDate(e.target.value)} min={startDate} required className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-sky-500 sm:text-sm" />
                            </div>
                             <div>
                                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                <select id="status" value={status} onChange={e => setStatus(e.target.value as any)} className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-sky-500 bg-white sm:text-sm">
                                    <option>Active</option>
                                    <option>Completed</option>
                                    <option>Expired</option>
                                </select>
                            </div>
                        </div>
                         <div className="pt-2">
                            <h3 className="text-md font-semibold text-gray-700 mb-3 border-t border-slate-200 pt-4">Extracted Deliverables</h3>
                            <div className="space-y-3">
                                {deliverables.map(d => (
                                    <DeliverableInput key={d.id} deliverable={d} onChange={handleDeliverableChange} onRemove={handleRemoveDeliverable} />
                                ))}
                            </div>
                            <Button type="button" variant="outline" size="sm" onClick={handleAddDeliverable} className="mt-3">Add Deliverable</Button>
                        </div>
                        <div className="pt-2">
                            <h3 className="text-md font-semibold text-gray-700 mb-3 border-t border-slate-200 pt-4">Link Projects</h3>
                            <MultiSelectCheckboxList
                                items={availableProjects}
                                selectedIds={assignedProjectIds}
                                onSelectionChange={setAssignedProjectIds}
                                placeholder="Assign projects to this MOU..."
                            />
                        </div>
                    </form>
                     <div className="p-4 bg-slate-50 flex justify-between items-center mt-auto border-t">
                        <Button variant="ghost" onClick={() => setView('input')}>&larr; Back to Input</Button>
                        <Button type="submit" variant="secondary" form="mou-form-review">Save MOU</Button>
                    </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default MOUAnalysisModal;