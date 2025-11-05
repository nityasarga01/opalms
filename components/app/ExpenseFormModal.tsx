
import React, { useState, useEffect } from 'react';
import { Project, Expense, Task, sanitizeProject } from './ProjectFormModal';
import Button from '../Button';
import CloseIcon from '../icons/CloseIcon';
import { useToast } from '../../contexts/ToastContext';

const EXPENSE_CATEGORIES = [
    'Personnel / Salaries',
    'Operations',
    'Logistics & Travel',
    'Administrative',
    'Marketing & Outreach',
    'Technology & Equipment',
    'Consultant Fees',
    'Training & Capacity Building',
    'Miscellaneous'
];

interface ExpenseFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (expenseData: Omit<Expense, 'id' | 'currency'>, projectId: string) => void;
  projectId?: string; // Pre-selects the project
  expenseData?: Expense & { projectId?: string }; // For editing
}

const ExpenseFormModal: React.FC<ExpenseFormModalProps> = ({ isOpen, onClose, onSave, projectId, expenseData }) => {
    const { showToast } = useToast();
    const [projects, setProjects] = useState<Project[]>([]);
    const [selectedProjectId, setSelectedProjectId] = useState<string>('');
    
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [category, setCategory] = useState('');
    const [receiptUrl, setReceiptUrl] = useState('');
    const [taskId, setTaskId] = useState<string | undefined>(undefined);

    const isEditing = !!expenseData;
    
    useEffect(() => {
        if (isOpen) {
            const savedProjects = JSON.parse(localStorage.getItem('opaims-projects') || '[]');
            setProjects(savedProjects.map(sanitizeProject));

            if (expenseData) {
                setSelectedProjectId(expenseData.projectId || '');
                setDescription(expenseData.description);
                setAmount(expenseData.amount.toString());
                setDate(expenseData.date);
                setCategory(expenseData.category);
                setReceiptUrl(expenseData.receiptUrl || '');
                setTaskId(expenseData.taskId);
            } else if (projectId) {
                setSelectedProjectId(projectId);
                // Reset other fields
                setDescription('');
                setAmount('');
                setDate(new Date().toISOString().split('T')[0]);
                setCategory('');
                setReceiptUrl('');
                setTaskId(undefined);
            } else {
                // Reset all for global add
                setSelectedProjectId('');
                setDescription('');
                setAmount('');
                setDate(new Date().toISOString().split('T')[0]);
                setCategory('');
                setReceiptUrl('');
                setTaskId(undefined);
            }
        }
    }, [isOpen, expenseData, projectId]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedProjectId) {
            showToast('You must select a project.', 'error');
            return;
        }
        if (!description.trim() || !amount || !date || !category.trim()) {
            showToast('Please fill out all required fields.', 'error');
            return;
        }

        onSave({
            description,
            amount: parseFloat(amount),
            date,
            category,
            receiptUrl,
            taskId
        }, selectedProjectId);
    };
    
    if (!isOpen) return null;

    const selectedProject = projects.find(p => p.id === selectedProjectId);
    const currency = selectedProject?.budget?.currency || '...';
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-[70]">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-xl max-h-[95vh] flex flex-col">
                <div className="flex justify-between items-center p-4 sm:p-6 border-b border-slate-200">
                    <h2 className="text-xl font-bold text-gray-800">{isEditing ? 'Edit Expense' : 'Log Expense'}</h2>
                    <button onClick={onClose} className="p-1 rounded-md hover:bg-slate-200"><CloseIcon className="w-6 h-6"/></button>
                </div>
                <form id="expense-form" onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
                     <div>
                        <label htmlFor="expenseProject" className="block text-sm font-medium text-gray-700 mb-1">Project <span className="text-red-500">*</span></label>
                        <select id="expenseProject" value={selectedProjectId} onChange={e => setSelectedProjectId(e.target.value)} required disabled={!!projectId} className="w-full p-2.5 border border-gray-300 rounded-md bg-white disabled:bg-slate-100">
                            <option value="" disabled>-- Select a Project --</option>
                            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="expDesc" className="block text-sm font-medium text-gray-700 mb-1">Description <span className="text-red-500">*</span></label>
                        <input id="expDesc" type="text" value={description} onChange={e => setDescription(e.target.value)} required className="w-full p-2.5 border border-gray-300 rounded-md"/>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="expAmount" className="block text-sm font-medium text-gray-700 mb-1">Amount ({currency}) <span className="text-red-500">*</span></label>
                            <input id="expAmount" type="number" value={amount} onChange={e => setAmount(e.target.value)} required min="0" step="any" className="w-full p-2.5 border border-gray-300 rounded-md"/>
                        </div>
                        <div>
                            <label htmlFor="expDate" className="block text-sm font-medium text-gray-700 mb-1">Date <span className="text-red-500">*</span></label>
                            <input id="expDate" type="date" value={date} onChange={e => setDate(e.target.value)} required className="w-full p-2.5 border border-gray-300 rounded-md"/>
                        </div>
                    </div>
                    <div>
                        <label htmlFor="expCat" className="block text-sm font-medium text-gray-700 mb-1">Category <span className="text-red-500">*</span></label>
                        <input id="expCat" list="expense-categories-form" type="text" value={category} onChange={e => setCategory(e.target.value)} required className="w-full p-2.5 border border-gray-300 rounded-md" placeholder="e.g., Operations"/>
                        <datalist id="expense-categories-form">
                            {EXPENSE_CATEGORIES.map(cat => <option key={cat} value={cat} />)}
                        </datalist>
                    </div>
                     <div>
                        <label htmlFor="receiptUrl" className="block text-sm font-medium text-gray-700 mb-1">Link Evidence / Receipt (Optional)</label>
                        <input id="receiptUrl" type="url" value={receiptUrl} onChange={e => setReceiptUrl(e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-md" placeholder="https://drive.google.com/receipt.pdf"/>
                    </div>
                    <div>
                        <label htmlFor="linkedTask" className="block text-sm font-medium text-gray-700 mb-1">Link to Task (Optional)</label>
                        <select id="linkedTask" value={taskId || ''} onChange={e => setTaskId(e.target.value || undefined)} className="w-full p-2.5 border border-gray-300 rounded-md bg-white" disabled={!selectedProject}>
                            <option value="">-- No linked task --</option>
                            {(selectedProject?.tasks || []).map(task => (
                                <option key={task.id} value={task.id}>{task.title}</option>
                            ))}
                        </select>
                    </div>
                </form>
                 <div className="p-4 bg-slate-50 flex justify-end space-x-3 mt-auto">
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="secondary" form="expense-form">{isEditing ? 'Save Changes' : 'Log Expense'}</Button>
                </div>
            </div>
        </div>
    );
};

export default ExpenseFormModal;
