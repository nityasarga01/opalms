
import React, { useState, useEffect } from 'react';
import Button from '../Button';
import type { ProjectTemplate } from './ProjectFormModal'; 
import SdgSelector from './SdgSelector';
import { useAuth } from '../../contexts/AuthContext';

interface ProjectTemplateFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (templateData: Omit<ProjectTemplate, 'id'> | ProjectTemplate) => void;
  templateData?: ProjectTemplate | null;
}

const ProjectTemplateFormModal: React.FC<ProjectTemplateFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  templateData,
}) => {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [sdgIds, setSdgIds] = useState<number[]>([]);
  const [isGlobal, setIsGlobal] = useState(false);

  useEffect(() => {
    if (templateData) {
      setName(templateData.name);
      setDescription(templateData.description);
      setCategory(templateData.category);
      setSdgIds(templateData.sdgIds || []);
      setIsGlobal(templateData.isGlobal || false);
    } else {
      // Reset for new template
      setName('');
      setDescription('');
      setCategory('');
      setSdgIds([]);
      setIsGlobal(false);
    }
  }, [templateData, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !category.trim()) {
        alert("Template Name and Category are required.");
        return;
    }
    const dataToSave = {
      name,
      description,
      category,
      sdgIds,
      isGlobal,
    };
    if (templateData && templateData.id) {
      onSave({ ...templateData, ...dataToSave });
    } else {
      onSave(dataToSave);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
        <div className="p-6 sm:p-8 border-b border-slate-200">
            <h2 className="text-2xl font-bold text-gray-800">
            {templateData ? 'Edit Project Template' : 'Create New Project Template'}
            </h2>
        </div>
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4">
          <div>
            <label htmlFor="templateName" className="block text-sm font-medium text-gray-700 mb-1">
              Template Name <span className="text-red-500">*</span>
            </label>
            <input
              id="templateName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="templateDescription" className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              id="templateDescription"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="templateCategory" className="block text-sm font-medium text-gray-700 mb-1">
              Category <span className="text-red-500">*</span>
            </label>
            <input
              id="templateCategory"
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
            />
          </div>
          <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Default SDGs (Optional)</label>
              <SdgSelector selectedIds={sdgIds} onSelectionChange={setSdgIds} />
          </div>

          {user?.role === 'super_admin' && (
            <div className="flex items-center pt-2">
                <input type="checkbox" id="isGlobal" checked={isGlobal} onChange={e => setIsGlobal(e.target.checked)} className="h-4 w-4 rounded"/>
                <label htmlFor="isGlobal" className="ml-2 text-sm font-medium text-gray-700">Make this a Global Template (available to all organizations)</label>
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-4 border-t border-slate-200 mt-6">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="secondary">
              {templateData ? 'Save Changes' : 'Create Template'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectTemplateFormModal;
