
import React, { useState, useEffect, useCallback } from 'react';
import { ProjectTemplate } from '../../components/app/ProjectFormModal';
import Button from '../../components/Button';
import PlusIcon from '../../components/icons/PlusIcon';
import EditIcon from '../../components/icons/EditIcon';
import TrashIcon from '../../components/icons/TrashIcon';
import ProjectTemplateFormModal from '../../components/app/ProjectTemplateFormModal';
import AiTemplateGeneratorModal from '../../components/app/AiTemplateGeneratorModal';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';
import WandSparklesIcon from '../../components/icons/WandSparklesIcon';

const ProjectTemplatesPage: React.FC = () => {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [templates, setTemplates] = useState<ProjectTemplate[]>([]);
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isAiModalOpen, setIsAiModalOpen] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState<ProjectTemplate | null>(null);

    const loadTemplates = useCallback(() => {
        const saved = localStorage.getItem('opaims-project-templates');
        if (saved) {
            setTemplates(JSON.parse(saved));
        } else {
             // Some default templates
            const defaultTemplates: ProjectTemplate[] = [
                { id: 'template-1', name: 'Community Health Camp', description: 'A template for organizing a one-day community health check-up camp.', category: 'Healthcare & Sanitation', sdgIds: [3] },
                { id: 'template-2', name: 'Digital Literacy Workshop', description: 'Template for a 5-day workshop on basic computer skills.', category: 'Education & Literacy', sdgIds: [4] },
            ];
            setTemplates(defaultTemplates);
            localStorage.setItem('opaims-project-templates', JSON.stringify(defaultTemplates));
        }
    }, []);

    useEffect(() => {
        loadTemplates();
    }, [loadTemplates]);

    const handleOpenFormModal = (template?: ProjectTemplate) => {
        setEditingTemplate(template || null);
        setIsFormModalOpen(true);
    };

    const handleSaveTemplate = (templateData: Omit<ProjectTemplate, 'id'> | ProjectTemplate) => {
        let updatedTemplates;
        if ('id' in templateData) {
            // Editing existing
            updatedTemplates = templates.map(t => t.id === templateData.id ? templateData : t);
            showToast('Template updated successfully!', 'success');
        } else {
            // Creating new
            const newTemplate: ProjectTemplate = { ...templateData, id: `template-${Date.now()}` };
            updatedTemplates = [newTemplate, ...templates];
            showToast('Template created successfully!', 'success');
        }
        setTemplates(updatedTemplates);
        localStorage.setItem('opaims-project-templates', JSON.stringify(updatedTemplates));
        setIsFormModalOpen(false);
        setEditingTemplate(null);
    };

    const handleDeleteTemplate = (templateId: string) => {
        if (window.confirm('Are you sure you want to delete this template?')) {
            const updatedTemplates = templates.filter(t => t.id !== templateId);
            setTemplates(updatedTemplates);
            localStorage.setItem('opaims-project-templates', JSON.stringify(updatedTemplates));
            showToast('Template deleted.', 'info');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">Project Templates</h1>
                <div className="flex gap-2">
                    {user?.role === 'super_admin' && (
                        <Button variant="secondary" onClick={() => setIsAiModalOpen(true)} leftIcon={<WandSparklesIcon className="w-5 h-5"/>}>
                            Create with AI
                        </Button>
                    )}
                    <Button variant="secondary" onClick={() => handleOpenFormModal()} leftIcon={<PlusIcon className="w-5 h-5"/>}>
                        Create New Template
                    </Button>
                </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Template Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {templates.map(template => (
                                <tr key={template.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{template.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{template.category}</td>
                                    <td className="px-6 py-4 text-sm text-gray-500 max-w-sm truncate">{template.description}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                        <Button variant="ghost" size="sm" onClick={() => handleOpenFormModal(template)} className="p-2"><EditIcon className="w-4 h-4" /></Button>
                                        <Button variant="ghost" size="sm" onClick={() => handleDeleteTemplate(template.id)} className="p-2 text-red-500 hover:bg-red-100"><TrashIcon className="w-4 h-4" /></Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {isFormModalOpen && (
                <ProjectTemplateFormModal
                    isOpen={isFormModalOpen}
                    onClose={() => setIsFormModalOpen(false)}
                    onSave={handleSaveTemplate}
                    templateData={editingTemplate}
                />
            )}
            {isAiModalOpen && (
                 <AiTemplateGeneratorModal
                    isOpen={isAiModalOpen}
                    onClose={() => setIsAiModalOpen(false)}
                    onSaveTemplate={handleSaveTemplate}
                />
            )}
        </div>
    );
};

export default ProjectTemplatesPage;
