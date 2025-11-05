
import React, { useState, useEffect, useMemo } from 'react';
import { Project, sanitizeProject } from '../../components/app/ProjectFormModal';
import { generateGrantProposalSection } from '../../services/geminiService';
import Button from '../../components/Button';
import SparklesIcon from '../../components/icons/SparklesIcon';
import LoadingSpinner from '../../components/app/LoadingSpinner';
import { useToast } from '../../contexts/ToastContext';
import { renderMarkdown } from '../../utils/markdownRenderer';
import CopyIcon from '../../components/icons/CopyIcon';
import PrintIcon from '../../components/icons/PrintIcon';
import SaveIcon from '../../components/icons/SaveIcon';


const SECTIONS = [
    'Executive Summary',
    'Statement of Need',
    'Project Description',
    'Goals and Objectives',
    'Target Population',
    'Activities and Timeline',
    'Monitoring and Evaluation',
    'Organizational Background',
    'Budget Narrative',
];

const GrantProposalAiPage: React.FC = () => {
    const { showToast } = useToast();
    const [projects, setProjects] = useState<Project[]>([]);
    const [selectedProjectId, setSelectedProjectId] = useState<string>('');
    const [funderInfo, setFunderInfo] = useState({ name: '', mission: '', requestedBudget: '' });
    const [activeSection, setActiveSection] = useState<string>(SECTIONS[0]);
    const [generatedContent, setGeneratedContent] = useState<Record<string, string>>({});
    const [isGenerating, setIsGenerating] = useState(false);
    const [userPrompt, setUserPrompt] = useState('');

    useEffect(() => {
        const savedProjects = localStorage.getItem('opaims-projects');
        if (savedProjects) {
            setProjects(JSON.parse(savedProjects).map(sanitizeProject));
        }
    }, []);

    const selectedProject = useMemo(() => {
        return projects.find(p => p.id === selectedProjectId);
    }, [projects, selectedProjectId]);

    const handleGenerate = async () => {
        if (!selectedProject) {
            showToast('Please select a project first.', 'error');
            return;
        }
        setIsGenerating(true);
        try {
            const projectSnapshot = {
                id: selectedProject.id,
                name: selectedProject.name,
                description: selectedProject.description,
                goal: selectedProject.description, // Re-use description as goal for simplicity
                kpis: selectedProject.kpis.map(k => ({ name: k.name, target: k.targetValue })),
                beneficiaries: selectedProject.demographics.beneficiaryCount,
                location: selectedProject.location,
            };

            const content = await generateGrantProposalSection(activeSection, projectSnapshot, funderInfo, userPrompt);
            setGeneratedContent(prev => ({ ...prev, [activeSection]: content }));
        } catch (e) {
            showToast(e instanceof Error ? e.message : `Failed to generate content for ${activeSection}`, 'error');
        } finally {
            setIsGenerating(false);
        }
    };
    
    const handleCopy = (content: string) => {
        navigator.clipboard.writeText(content).then(() => {
            showToast('Section content copied to clipboard!', 'success');
        });
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800 flex items-center">
                <SparklesIcon className="w-8 h-8 mr-3 text-purple-500" />
                AI Grant Proposal Assistant
            </h1>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Configuration Panel */}
                <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow-md border border-slate-200 space-y-4">
                    <div>
                        <label htmlFor="project" className="block text-sm font-medium text-gray-700">1. Select Project</label>
                        <select id="project" value={selectedProjectId} onChange={e => setSelectedProjectId(e.target.value)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm rounded-md">
                            <option value="" disabled>-- Choose a project --</option>
                            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                     <div>
                        <h3 className="text-sm font-medium text-gray-700">2. Funder Information</h3>
                        <div className="space-y-2 mt-1">
                            <input type="text" value={funderInfo.name} onChange={e => setFunderInfo({...funderInfo, name: e.target.value})} placeholder="Funder Name" className="w-full text-sm p-2 border rounded-md"/>
                            <textarea value={funderInfo.mission} onChange={e => setFunderInfo({...funderInfo, mission: e.target.value})} rows={2} placeholder="Funder's Mission / Focus Area" className="w-full text-sm p-2 border rounded-md"/>
                             <input type="text" value={funderInfo.requestedBudget} onChange={e => setFunderInfo({...funderInfo, requestedBudget: e.target.value})} placeholder="Requested Budget (e.g., $50,000)" className="w-full text-sm p-2 border rounded-md"/>
                        </div>
                    </div>
                     <div>
                        <h3 className="text-sm font-medium text-gray-700">3. Select Section to Generate</h3>
                        <div className="mt-2 flex flex-col space-y-1">
                            {SECTIONS.map(section => (
                                <button key={section} onClick={() => setActiveSection(section)} className={`px-3 py-2 text-left text-sm rounded-md ${activeSection === section ? 'bg-sky-100 text-sky-700 font-semibold' : 'hover:bg-slate-100'}`}>
                                    {section} {generatedContent[section] && '✓'}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Generation & Output Panel */}
                <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md border border-slate-200 flex flex-col">
                    <h2 className="text-xl font-bold text-gray-800 mb-2">Section: {activeSection}</h2>
                    <div className="mb-4">
                         <label htmlFor="user-prompt" className="text-xs font-medium text-gray-600">Add custom instructions (optional)</label>
                         <textarea id="user-prompt" value={userPrompt} onChange={e => setUserPrompt(e.target.value)} placeholder="e.g., 'Keep it under 300 words', 'Emphasize the role of technology'..." className="w-full text-sm mt-1 p-2 border border-gray-300 rounded-md" rows={2}/>
                    </div>
                    <Button size="lg" variant="secondary" onClick={handleGenerate} disabled={isGenerating || !selectedProjectId}>
                        {isGenerating ? 'Generating...' : `Generate ${activeSection}`}
                    </Button>

                    <div className="mt-4 pt-4 border-t flex-grow overflow-y-auto">
                        {isGenerating ? (
                             <div className="flex justify-center items-center h-full"><LoadingSpinner text="AI is writing, please wait..."/></div>
                        ) : generatedContent[activeSection] ? (
                            <div>
                                <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: renderMarkdown(generatedContent[activeSection]) }} />
                                <div className="mt-4 flex gap-2">
                                    <Button variant="outline" size="sm" onClick={() => handleCopy(generatedContent[activeSection])} leftIcon={<CopyIcon className="w-4 h-4"/>}>Copy</Button>
                                </div>
                            </div>
                        ) : (
                            <p className="text-center text-gray-500 py-10">Generated content will appear here.</p>
                        )}
                    </div>

                    <div className="mt-auto pt-4 border-t flex justify-end gap-2">
                        <Button variant="outline" size="md" leftIcon={<PrintIcon className="w-4 h-4"/>}>Print Proposal</Button>
                        <Button variant="primary" size="md" leftIcon={<SaveIcon className="w-4 h-4"/>}>Save Proposal</Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GrantProposalAiPage;
