import React, { useState } from 'react';
import { ProjectTemplate } from './ProjectFormModal';
import { generateTemplateFromGoal } from '../../services/geminiService';
import Button from '../Button';
import CloseIcon from '../icons/CloseIcon';
import LightBulbIcon from '../icons/LightBulbIcon';
import LoadingSpinner from './LoadingSpinner';
import { useToast } from '../../contexts/ToastContext';
import WandSparklesIcon from '../icons/WandSparklesIcon';

interface AiTemplateGeneratorModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSaveTemplate: (template: Omit<ProjectTemplate, 'id'>) => void;
}

const AiTemplateGeneratorModal: React.FC<AiTemplateGeneratorModalProps> = ({ isOpen, onClose, onSaveTemplate }) => {
    const { showToast } = useToast();
    const [goal, setGoal] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [generatedTemplate, setGeneratedTemplate] = useState<Partial<ProjectTemplate> | null>(null);

    const handleGenerate = async () => {
        if (!goal.trim()) {
            showToast('Please enter a project goal or theme.', 'error');
            return;
        }
        setIsLoading(true);
        setGeneratedTemplate(null);
        try {
            const template = await generateTemplateFromGoal(goal);
            setGeneratedTemplate(template);
            showToast('AI has generated a template!', 'success');
        } catch (e) {
            showToast(e instanceof Error ? e.message : "Failed to generate template", "error");
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSave = () => {
        if (!generatedTemplate) return;
        
        const templateToSave = {
            name: generatedTemplate.name || 'Untitled AI Template',
            description: generatedTemplate.description || '',
            category: generatedTemplate.category || 'AI Generated',
            defaultKPIs: generatedTemplate.defaultKPIs || [],
            sdgIds: generatedTemplate.sdgIds || [],
            isGlobal: true, // AI templates are global by default
            suggestedMethodology: generatedTemplate.suggestedMethodology || '',
            defaultTasks: generatedTemplate.defaultTasks || [],
            defaultMilestones: generatedTemplate.defaultMilestones || [],
        };

        onSaveTemplate(templateToSave);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-[70]">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center p-4 border-b">
                    <h2 className="text-xl font-bold text-gray-800 flex items-center">
                        <WandSparklesIcon className="w-6 h-6 mr-2 text-purple-500" />
                        AI Project Template Builder
                    </h2>
                    <button onClick={onClose} className="p-1 rounded-md hover:bg-slate-200"><CloseIcon className="w-6 h-6" /></button>
                </div>
                <div className="p-6 space-y-4 overflow-y-auto">
                    <div>
                        <label htmlFor="goal" className="block text-sm font-medium text-gray-700 mb-1">Enter your project goal or theme:</label>
                        <textarea id="goal" value={goal} onChange={e => setGoal(e.target.value)} rows={3} className="w-full p-2 border border-gray-300 rounded-md" placeholder="e.g., A project to improve digital literacy for rural women in India" />
                        <div className="text-right mt-2">
                            <Button onClick={handleGenerate} disabled={isLoading} leftIcon={<LightBulbIcon className="w-5 h-5"/>}>
                                {isLoading ? 'Generating...' : 'Generate Template'}
                            </Button>
                        </div>
                    </div>
                    {isLoading && (
                        <div className="flex justify-center py-8"><LoadingSpinner text="AI is designing your project template..."/></div>
                    )}
                    {generatedTemplate && (
                        <div className="mt-4 pt-4 border-t space-y-3">
                            <h3 className="font-semibold text-lg">Generated Template Preview:</h3>
                            <div className="p-4 bg-slate-50 border rounded-md">
                                <p><strong>Name:</strong> {generatedTemplate.name}</p>
                                <p><strong>Description:</strong> {generatedTemplate.description}</p>
                                <p><strong>Category:</strong> {generatedTemplate.category}</p>
                                <p><strong>SDGs:</strong> {generatedTemplate.sdgIds?.join(', ')}</p>
                                <p><strong>Suggested KPIs:</strong></p>
                                <ul className="list-disc list-inside ml-4">
                                    {(generatedTemplate.defaultKPIs || []).map((kpi, i) => <li key={i}>{kpi.name} ({kpi.unit})</li>)}
                                </ul>
                            </div>
                        </div>
                    )}
                </div>
                <div className="p-4 bg-slate-50 flex justify-end space-x-3 mt-auto">
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button variant="secondary" onClick={handleSave} disabled={!generatedTemplate || isLoading}>Save Template</Button>
                </div>
            </div>
        </div>
    );
};

export default AiTemplateGeneratorModal;