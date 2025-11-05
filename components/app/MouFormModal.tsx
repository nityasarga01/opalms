
import React, { useState, useEffect, useMemo } from 'react';
import { MOU, MOUDDeliverable, Project } from './ProjectFormModal';
import Button from '../Button';
import CloseIcon from '../icons/CloseIcon';
import PlusIcon from '../icons/PlusIcon';
import UploadIcon from '../icons/UploadIcon';
import DeliverableInput from './DeliverableInput';
import MultiSelectCheckboxList from './MultiSelectCheckboxList';

interface MouFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (mou: MOU, assignedProjectIds: string[]) => void;
  mouData: MOU | null;
  allProjects: Project[];
}

const initialDeliverable: Omit<MOUDDeliverable, 'id'> = { title: '', description: '' };

const MouFormModal: React.FC<MouFormModalProps> = ({ isOpen, onClose, onSave, mouData, allProjects }) => {
  const [title, setTitle] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [status, setStatus] = useState<'Active' | 'Completed' | 'Expired'>('Active');
  const [fundingAmount, setFundingAmount] = useState<string>('');
  const [currency, setCurrency] = useState('INR');
  const [deliverables, setDeliverables] = useState<MOUDDeliverable[]>([]);
  const [assignedProjectIds, setAssignedProjectIds] = useState<string[]>([]);
  

  useEffect(() => {
    if (isOpen && mouData) {
      setTitle(mouData.title);
      setPartnerName(mouData.partnerName);
      setStartDate(mouData.startDate);
      setEndDate(mouData.endDate);
      setStatus(mouData.status);
      setFundingAmount(mouData.fundingAmount?.toString() || '');
      setCurrency(mouData.currency || 'INR');
      setDeliverables(mouData.deliverables);
      setAssignedProjectIds(allProjects.filter(p => p.mouId === mouData.id).map(p => p.id));
    } else {
      setTitle('');
      setPartnerName('');
      setStartDate('');
      setEndDate('');
      setStatus('Active');
      setFundingAmount('');
      setCurrency('INR');
      setDeliverables([{ ...initialDeliverable, id: `d-${Date.now()}` }]);
      setAssignedProjectIds([]);
    }
  }, [isOpen, mouData, allProjects]);

  const handleAddDeliverable = () => {
    setDeliverables([...deliverables, { ...initialDeliverable, id: `d-${Date.now()}` }]);
  };

  const handleRemoveDeliverable = (id: string) => {
    setDeliverables(deliverables.filter(d => d.id !== id));
  };

  const handleDeliverableChange = (id: string, updatedValues: Partial<MOUDDeliverable>) => {
    setDeliverables(deliverables.map(d => (d.id === id ? { ...d, ...updatedValues } : d)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mouData) return; // Should not happen in edit-only mode
    
    const finalDeliverables = deliverables.filter(d => d.title.trim() !== '' && d.description.trim() !== '');
    if (finalDeliverables.length === 0) {
      alert('At least one valid deliverable is required.');
      return;
    }
    const dataToSave: MOU = { 
        ...mouData,
        title, 
        partnerName, 
        startDate, 
        endDate, 
        status, 
        fundingAmount: fundingAmount ? parseFloat(fundingAmount) : undefined,
        currency: fundingAmount ? currency : undefined,
        deliverables: finalDeliverables 
    };

    onSave(dataToSave, assignedProjectIds);
  };
  
   const availableProjects = useMemo(() => {
    // A project is available if it's unassigned OR assigned to the MOU being edited.
    return allProjects
      .filter(p => !p.mouId || p.mouId === mouData?.id)
      .map(p => ({ id: p.id, name: p.name }));
  }, [allProjects, mouData]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[95vh] flex flex-col">
        <div className="flex justify-between items-center p-4 sm:p-6 border-b border-slate-200 sticky top-0 bg-slate-50 z-10 rounded-t-lg">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800">{mouData ? 'Edit MOU' : 'Add New MOU'}</h2>
          <button onClick={onClose} className="p-1 rounded-md hover:bg-slate-200 transition-colors">
            <CloseIcon className="w-6 h-6 text-gray-600" />
          </button>
        </div>
        <form id="mou-form" onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-grow">
          <div>
            <label htmlFor="mouTitle" className="block text-sm font-medium text-gray-700 mb-1">MOU Title <span className="text-red-500">*</span></label>
            <input type="text" id="mouTitle" value={title} onChange={e => setTitle(e.target.value)} required className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 sm:text-sm" />
          </div>
          <div>
            <label htmlFor="partnerName" className="block text-sm font-medium text-gray-700 mb-1">Partner/Donor Name <span className="text-red-500">*</span></label>
            <input type="text" id="partnerName" value={partnerName} onChange={e => setPartnerName(e.target.value)} required className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 sm:text-sm" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">Start Date <span className="text-red-500">*</span></label>
              <input type="date" id="startDate" value={startDate} onChange={e => setStartDate(e.target.value)} required className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 sm:text-sm" />
            </div>
            <div>
              <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-1">End Date <span className="text-red-500">*</span></label>
              <input type="date" id="endDate" value={endDate} onChange={e => setEndDate(e.target.value)} min={startDate} required className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 sm:text-sm" />
            </div>
          </div>
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="fundingAmount" className="block text-sm font-medium text-gray-700 mb-1">Funding Amount (Optional)</label>
                    <input type="number" id="fundingAmount" value={fundingAmount} onChange={e => setFundingAmount(e.target.value)} min="0" step="any" className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-md shadow-sm" />
                </div>
                 <div>
                    <label htmlFor="currency" className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
                    <select id="currency" value={currency} onChange={e => setCurrency(e.target.value)} className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-md shadow-sm bg-white">
                        <option value="INR">Indian Rupee (INR)</option>
                        <option value="USD">US Dollar (USD)</option>
                        <option value="EUR">Euro (EUR)</option>
                    </select>
                </div>
           </div>
          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select id="status" value={status} onChange={e => setStatus(e.target.value as any)} className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 sm:text-sm bg-white">
              <option>Active</option>
              <option>Completed</option>
              <option>Expired</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Upload MOU Document</label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
              <div className="space-y-1 text-center">
                <UploadIcon className="mx-auto h-12 w-12 text-gray-400" />
                <div className="flex text-sm text-gray-600">
                  <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-sky-600 hover:text-sky-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-sky-500">
                    <span>Upload a file</span>
                    <input id="file-upload" name="file-upload" type="file" className="sr-only" />
                  </label>
                  <p className="pl-1">or drag and drop</p>
                </div>
                <p className="text-xs text-gray-500">PDF up to 10MB (Placeholder)</p>
              </div>
            </div>
          </div>
          <div className="pt-2">
            <h3 className="text-lg font-semibold text-gray-700 mb-3 border-t border-slate-200 pt-4">Deliverables</h3>
            <div className="space-y-3">
              {deliverables.map(d => (
                <DeliverableInput key={d.id} deliverable={d} onChange={handleDeliverableChange} onRemove={handleRemoveDeliverable} />
              ))}
            </div>
            <Button type="button" variant="outline" size="sm" onClick={handleAddDeliverable} leftIcon={<PlusIcon className="w-4 h-4" />} className="mt-3 text-sm border-sky-500 text-sky-600 hover:bg-sky-50">
              Add Deliverable
            </Button>
          </div>
           <div className="pt-2">
            <h3 className="text-lg font-semibold text-gray-700 mb-3 border-t border-slate-200 pt-4">Link Projects</h3>
              <MultiSelectCheckboxList 
                items={availableProjects}
                selectedIds={assignedProjectIds}
                onSelectionChange={setAssignedProjectIds}
                placeholder="Assign projects to this MOU..."
              />
          </div>
        </form>
        <div className="flex justify-end space-x-3 p-4 sm:p-6 border-t border-slate-200 sticky bottom-0 bg-slate-50 z-10 rounded-b-lg">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="secondary" form="mou-form">{mouData ? 'Save Changes' : 'Create MOU'}</Button>
        </div>
      </div>
    </div>
  );
};

export default MouFormModal;
