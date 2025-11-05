
import React, { useState, useEffect, useCallback } from 'react';
import { Project, sanitizeProject } from '../../components/app/ProjectFormModal';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';
import { generateProjectReport, generateFinancialReport, generateReportFromDocument } from '../../services/geminiService';
import Button from '../../components/Button';
import MultiSelectCheckboxList from '../../components/app/MultiSelectCheckboxList';
import EditReportModal from '../../components/app/EditReportModal';
import ReportCard from '../../components/app/ReportCard';
import DocumentReportIcon from '../../components/icons/DocumentReportIcon';
import SparklesIcon from '../../components/icons/SparklesIcon';
import LoadingSpinner from '../../components/app/LoadingSpinner';

type ReportType = 'periodic_progress' | 'annual_csr' | 'impact' | 'financial';
type GeneratorView = 'standard' | 'document';

export interface SavedReport {
    id: string;
    title: string;
    type: string;
    projectIds: string[];
    projectNames: string[];
    dateRange?: { start: string, end: string };
    content: string;
    generatedAt: string;
}

const ReportsPage: React.FC = () => {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [projects, setProjects] = useState<Project[]>([]);
    const [savedReports, setSavedReports] = useState<SavedReport[]>([]);
    
    // Form state
    const [reportType, setReportType] = useState<ReportType>('periodic_progress');
    const [selectedProjectIds, setSelectedProjectIds] = useState<string[]>([]);
    const [dateRange, setDateRange] = useState({ start: '', end: '' });
    const [userPrompt, setUserPrompt] = useState('');

    // Document analysis state
    const [documentText, setDocumentText] = useState('');
    const [documentPrompt, setDocumentPrompt] = useState('');
    
    // Modal & Loading state
    const [isGenerating, setIsGenerating] = useState(false);
    const [activeReport, setActiveReport] = useState<SavedReport | null>(null);
    const [generatorView, setGeneratorView] = useState<GeneratorView>('standard');
    
    const loadData = useCallback(() => {
        const savedProjects = localStorage.getItem('opaims-projects');
        const savedReportsData = localStorage.getItem('opaims-reports');
        if (savedProjects) setProjects(JSON.parse(savedProjects).map(sanitizeProject));
        if (savedReportsData) setSavedReports(JSON.parse(savedReportsData));
    }, []);

    useEffect(() => { loadData(); }, [loadData]);

    const handleGenerate = async () => {
        setIsGenerating(true);
        try {
            const selectedProjects = projects.filter(p => selectedProjectIds.includes(p.id));
            let content = '';
            let title = 'New Report';

            if (generatorView === 'standard') {
                 if (selectedProjects.length === 0) { showToast('Please select at least one project.', 'error'); return; }
                 if (reportType === 'financial') {
                    content = await generateFinancialReport(selectedProjects, dateRange, userPrompt);
                    title = 'Financial Report';
                 } else {
                    content = await generateProjectReport(selectedProjects, reportType, dateRange, userPrompt);
                    title = `${reportType.replace('_', ' ')} Report`;
                 }
            } else { // Document view
                if (!documentText.trim() || !documentPrompt.trim()) {
                    showToast('Document content and your instructions are required.', 'error'); return;
                }
                content = await generateReportFromDocument(documentText, documentPrompt);
                title = "Document-Based Report";
            }
            
            const newReport: SavedReport = {
                id: `rep-${Date.now()}`,
                title: title,
                type: reportType,
                projectIds: selectedProjectIds,
                projectNames: selectedProjects.map(p => p.name),
                dateRange: dateRange.start && dateRange.end ? dateRange : undefined,
                content: content,
                generatedAt: new Date().toISOString()
            };
            setActiveReport(newReport);

        } catch(e) {
            showToast(e instanceof Error ? e.message : 'Failed to generate report.', 'error');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSaveReport = (report: SavedReport) => {
        const existing = savedReports.find(r => r.id === report.id);
        const updatedReports = existing
            ? savedReports.map(r => r.id === report.id ? report : r)
            : [report, ...savedReports];
        setSavedReports(updatedReports);
        localStorage.setItem('opaims-reports', JSON.stringify(updatedReports));
        showToast('Report saved to library!', 'success');
        setActiveReport(null); // Close modal
    };
    
    const handleDeleteReport = (reportId: string) => {
        if(window.confirm('Are you sure you want to delete this report?')) {
            const updated = savedReports.filter(r => r.id !== reportId);
            setSavedReports(updated);
            localStorage.setItem('opaims-reports', JSON.stringify(updated));
            showToast('Report deleted.', 'info');
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Report Generator</h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow-md border space-y-4">
                    <h2 className="text-xl font-bold text-gray-800">Configuration</h2>
                    
                    <div className="flex space-x-1 p-1 bg-slate-100 rounded-full">
                        <button onClick={() => setGeneratorView('standard')} className={`w-full text-center px-3 py-1.5 text-sm font-semibold rounded-full ${generatorView === 'standard' ? 'bg-white shadow' : 'text-gray-600'}`}>Standard Reports</button>
                        <button onClick={() => setGeneratorView('document')} className={`w-full text-center px-3 py-1.5 text-sm font-semibold rounded-full ${generatorView === 'document' ? 'bg-white shadow' : 'text-gray-600'}`}>From Document</button>
                    </div>

                    {generatorView === 'standard' ? (
                        <>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Report Type</label>
                            <select value={reportType} onChange={e => setReportType(e.target.value as ReportType)} className="w-full mt-1 p-2 border rounded-md bg-white">
                                <option value="periodic_progress">Periodic Progress</option>
                                <option value="annual_csr">Annual CSR</option>
                                <option value="impact">Impact Assessment</option>
                                <option value="financial">Financial Report</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Projects</label>
                            <MultiSelectCheckboxList items={projects.map(p => ({id: p.id, name: p.name}))} selectedIds={selectedProjectIds} onSelectionChange={setSelectedProjectIds} placeholder="Select projects..."/>
                        </div>
                         <div className="grid grid-cols-2 gap-4">
                            <div><label className="block text-sm font-medium">Start Date</label><input type="date" value={dateRange.start} onChange={e => setDateRange({...dateRange, start: e.target.value})} className="w-full mt-1 p-2 border rounded-md"/></div>
                            <div><label className="block text-sm font-medium">End Date</label><input type="date" value={dateRange.end} onChange={e => setDateRange({...dateRange, end: e.target.value})} className="w-full mt-1 p-2 border rounded-md"/></div>
                        </div>
                         <div>
                            <label className="block text-sm font-medium">Additional Instructions</label>
                            <textarea value={userPrompt} onChange={e => setUserPrompt(e.target.value)} rows={3} className="w-full mt-1 p-2 border rounded-md" placeholder="e.g., focus on SDG 5, write in a formal tone..."/>
                        </div>
                        </>
                    ) : (
                        <>
                         <div>
                            <label className="block text-sm font-medium text-gray-700">Paste Document Content</label>
                             <textarea value={documentText} onChange={e => setDocumentText(e.target.value)} rows={8} className="w-full mt-1 p-2 border rounded-md" placeholder="Paste text from a PDF, website, or any document..."/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">What should the AI do?</label>
                            <textarea value={documentPrompt} onChange={e => setDocumentPrompt(e.target.value)} rows={3} className="w-full mt-1 p-2 border rounded-md" placeholder="e.g., 'Summarize this report', 'Extract key financial figures', 'Turn this into a blog post'"/>
                        </div>
                        </>
                    )}
                   
                    <Button fullWidth size="lg" onClick={handleGenerate} disabled={isGenerating} leftIcon={<SparklesIcon className="w-5 h-5"/>}>
                       {isGenerating ? 'Generating...' : 'Generate with AI'}
                    </Button>
                </div>
                <div className="lg:col-span-2 space-y-4">
                    <h2 className="text-xl font-bold text-gray-800">Report Library</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {savedReports.length > 0 ? savedReports.map(report => (
                            <ReportCard key={report.id} report={report} onEdit={() => setActiveReport(report)} onDelete={() => handleDeleteReport(report.id)}/>
                        )) : <p className="md:col-span-2 text-center text-gray-500 py-10">Your saved reports will appear here.</p>}
                    </div>
                </div>
            </div>
            {activeReport && (
                <EditReportModal 
                    isOpen={!!activeReport} 
                    onClose={() => setActiveReport(null)}
                    report={activeReport}
                    onSave={handleSaveReport}
                    isGenerating={isGenerating}
                />
            )}
        </div>
    );
};

export default ReportsPage;
