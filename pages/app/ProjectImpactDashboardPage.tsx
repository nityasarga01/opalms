import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Project, MOU, Testimonial, Recommendation, sanitizeProject, Milestone } from '../../components/app/ProjectFormModal';
import Button from '../../components/Button';
import { generateImpactAnalysisReport } from '../../services/geminiService';
import { SDG_GOALS } from '../../components/app/SdgGoals';
import GrantAiIcon from '../../components/icons/GrantAiIcon';
import PrintIcon from '../../components/icons/PrintIcon';
import CopyIcon from '../../components/icons/CopyIcon';
import SdgIcon from '../../components/icons/SdgIcon';
import ArrowLeftIcon from '../../components/icons/ArrowLeftIcon';
import TestimonialModal from '../../components/app/TestimonialModal';
import RecommendationModal from '../../components/app/RecommendationModal';
import PlusIcon from '../../components/icons/PlusIcon';
import ChatBubbleLeftRightIcon from '../../components/icons/ChatBubbleLeftRightIcon';
import KpiProgressTable, { KpiProgressDataItem } from '../../components/app/KpiProgressTable';
import LightBulbIcon from '../../components/icons/LightBulbIcon';
import StatCard from '../../components/app/StatCard';
import ArrowTrendingUpIcon from '../../components/icons/ArrowTrendingUpIcon';
import BudgetIcon from '../../components/icons/BudgetIcon';
import ClipboardDocumentCheckIcon from '../../components/icons/ClipboardDocumentCheckIcon';
import UsersIcon from '../../components/icons/UsersIcon';
import { format } from 'date-fns/format';
import { parseISO } from 'date-fns/parseISO';
import DonutChart from '../../components/app/DonutChart';
import BarChartPlaceholder from '../../components/app/BarChartPlaceholder';
import { renderMarkdown } from '../../utils/markdownRenderer';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';
import { PERMISSIONS } from '../../services/permissionService';
import PermissionDeniedPage from './PermissionDeniedPage';
import ShareIcon from '../../components/icons/ShareIcon';
import LoadingSpinner from '../../components/app/LoadingSpinner';
import HandshakeIcon from '../../components/icons/HandshakeIcon';
import GlobeAltIcon from '../../components/icons/GlobeAltIcon';
import TrophyIcon from '../../components/icons/TrophyIcon';

// Helper to calculate project task progress
const calculateProjectProgress = (project: Project): number => {
    const totalTasks = project.tasks.length;
    if (totalTasks === 0) return 0;
    const completedTasks = project.tasks.filter(t => t.status === 'Done').length;
    return (completedTasks / totalTasks) * 100;
};

const ProjectImpactDashboardPage: React.FC = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const { showToast } = useToast();
    const { can } = useAuth();

    const [project, setProject] = useState<Project | null>(null);
    const [linkedMOU, setLinkedMOU] = useState<MOU | null>(null);
    const [isTestimonialModalOpen, setIsTestimonialModalOpen] = useState(false);
    const [isRecommendationModalOpen, setIsRecommendationModalOpen] = useState(false);
    const [generatedReport, setGeneratedReport] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    const loadData = useCallback(() => {
         if (projectId) {
            const savedProjects = localStorage.getItem('opaims-projects');
            const savedMous = localStorage.getItem('opaims-mous');
            
            if (savedProjects) {
                const p = JSON.parse(savedProjects).find((p: any) => p.id === projectId);
                setProject(p ? sanitizeProject(p) : null);
                
                if (p && p.mouId && savedMous) {
                    const m = JSON.parse(savedMous).find((m: MOU) => m.id === p.mouId);
                    setLinkedMOU(m || null);
                }
            }
        }
    }, [projectId]);
    
    useEffect(() => {
        loadData();
        window.addEventListener('storage', loadData);
        return () => window.removeEventListener('storage', loadData);
    }, [loadData]);
    
    useEffect(() => {
        if (project && projectId) {
            const savedProjects = localStorage.getItem('opaims-projects');
            if (savedProjects) {
                const allProjects: Project[] = JSON.parse(savedProjects);
                const updatedProjects = allProjects.map(p => p.id === projectId ? project : p);
                localStorage.setItem('opaims-projects', JSON.stringify(updatedProjects));
            }
        }
    }, [project, projectId]);

    const handleGenerateReport = async () => {
        if (!project) return;
        setIsGenerating(true);
        setGeneratedReport('');
        try {
            const report = await generateImpactAnalysisReport(project, linkedMOU?.title);
            setGeneratedReport(report);
        } catch(e) {
            setGeneratedReport("An error occurred while generating the report. Please try again.");
        } finally {
            setIsGenerating(false);
        }
    };
    
    const handleCopy = () => {
        const plainText = generatedReport
            .replace(/### (.*)/g, '\n--- $1 ---\n')
            .replace(/#### (.*)/g, '\n$1\n')
            .replace(/\*\*(.*?)\*\*/g, '$1')
            .replace(/\*(.*?)\*/g, '$1')
            .replace(/\|---*\|/g, '')
            .replace(/\|/g, '\t')
            .replace(/<\/?[^>]+(>|$)/g, "");

        navigator.clipboard.writeText(plainText.trim()).then(() => {
            showToast('Report text copied to clipboard!', 'success');
        }, () => {
            showToast('Failed to copy report text.', 'error');
        });
    };

    const handleShare = async () => {
        if (generatedReport) {
            if (navigator.share) {
                try {
                    await navigator.share({
                        title: `Impact Report for ${project?.name}`,
                        text: generatedReport,
                    });
                } catch (error) {
                    console.log('Sharing failed or was cancelled.', error);
                }
            } else {
                showToast('Web Share API is not supported in your browser.', 'info');
            }
        }
    };

    const handleSaveTestimonial = (testimonial: Omit<Testimonial, 'id'>) => {
        if (project) {
            const newTestimonial = { ...testimonial, id: `test-${Date.now()}`};
            setProject({...project, testimonials: [...project.testimonials, newTestimonial]});
            showToast('Testimonial added successfully.', 'success');
        }
        setIsTestimonialModalOpen(false);
    };

    const handleSaveRecommendation = (recommendation: Omit<Recommendation, 'id'>) => {
        if(project) {
            const newRecommendation = { ...recommendation, id: `rec-${Date.now()}` };
            setProject({...project, recommendations: [...project.recommendations, newRecommendation] });
            showToast('Recommendation added successfully.', 'success');
        }
        setIsRecommendationModalOpen(false);
    }
    
    const kpiProgressData = useMemo((): KpiProgressDataItem[] => {
        if (!project) return [];
        return project.kpis.map(kpi => {
            const activityContributions = (project.activities || [])
                .flatMap(a => a.kpiContributions)
                .filter(c => c.kpiId === kpi.id)
                .reduce((sum, c) => sum + c.value, 0);
    
            const taskContributions = (project.tasks || [])
                .filter(t => t.status === 'Done')
                .flatMap(t => t.kpiContributions || [])
                .filter(c => c.kpiId === kpi.id)
                .reduce((sum, c) => sum + c.value, 0);
            
            const baseline = parseFloat(kpi.baselineValue || '0');
            const totalAchieved = baseline + activityContributions + taskContributions;
            const target = parseFloat(kpi.targetValue || '0');
            const progress = target > 0 ? (totalAchieved / target) * 100 : 0;
            
            return { 
                ...kpi, 
                achievedValue: totalAchieved, 
                progress: Math.min(100, Math.max(0, progress)),
                achievedInProject: activityContributions + taskContributions
            };
        });
    }, [project]);

    const deliverableProgress = useMemo(() => {
        if (!project || !linkedMOU || !project.mouDeliverableIds) return [];
        const projectProgress = calculateProjectProgress(project);
        return linkedMOU.deliverables
            .filter(d => project.mouDeliverableIds!.includes(d.id))
            .map(d => ({ ...d, progress: projectProgress }));
    }, [project, linkedMOU]);

    const milestoneProgress = useMemo(() => {
        if (!project || !project.milestones || project.milestones.length === 0) return [];
        return project.milestones.map(m => {
            const totalTasks = (m.linkedTaskIds || []).length;
            if (totalTasks === 0) return { ...m, progress: 0 };
            const completedTasks = project.tasks.filter(t => (m.linkedTaskIds || []).includes(t.id) && t.status === 'Done').length;
            const progress = (completedTasks / totalTasks) * 100;
            return { ...m, progress };
        }).sort((a,b) => (a.dueDate && b.dueDate) ? new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime() : 0);
    }, [project]);

    const avgKpiProgress = kpiProgressData.length > 0 ? kpiProgressData.reduce((acc, kpi) => acc + kpi.progress, 0) / kpiProgressData.length : 0;
    const totalSpent = project ? project.expenses.reduce((sum, exp) => sum + exp.amount, 0) : 0;
    const budgetAmount = project?.budget?.amount || 0;
    const budgetUtilization = budgetAmount > 0 ? (totalSpent / budgetAmount) * 100 : 0;
    const completedTasksCount = project ? project.tasks.filter(t => t.status === 'Done').length : 0;
    const taskCompletionPercentage = project && project.tasks.length > 0 ? (completedTasksCount / project.tasks.length) * 100 : 0;

    const taskStatusData = project ? {
        'To Do': project.tasks.filter(t => t.status === 'To Do').length,
        'In Progress': project.tasks.filter(t => t.status === 'In Progress').length,
        'Done': completedTasksCount,
    } : { 'To Do': 0, 'In Progress': 0, 'Done': 0 };

    if (!project) {
        return <div className="text-center p-8"><LoadingSpinner text="Loading project..."/></div>;
    }

    if (!can(PERMISSIONS.PROJECT_VIEW_IMPACT_DASHBOARD, project)) {
        return <PermissionDeniedPage />;
    }
    
    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <Button variant="ghost" size="sm" onClick={() => navigate(`/app/projects/${projectId}`)} className="mb-2 text-sky-600 hover:text-sky-800 hover:bg-sky-100">
                    <ArrowLeftIcon className="w-4 h-4 mr-2" /> Back to Project Details
                </Button>
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Impact Dashboard</h1>
                    <p className="text-lg text-gray-600">{project.name}</p>
                </div>
            </div>

            {/* Top Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                 <StatCard title="Beneficiaries Reached" value={project.demographics.beneficiaryCount.toLocaleString()} icon={<UsersIcon className="w-6 h-6 text-purple-600" />} />
                <StatCard title="Budget Utilization" value={`${budgetUtilization.toFixed(0)}%`} icon={<BudgetIcon className="w-6 h-6 text-green-600" />} description={`${project.budget?.currency || '$'} ${totalSpent.toLocaleString()} Spent`} />
                <StatCard title="Task Completion" value={`${taskCompletionPercentage.toFixed(0)}%`} icon={<ClipboardDocumentCheckIcon className="w-6 h-6 text-blue-600" />} description={`${completedTasksCount} of ${project.tasks.length} tasks`} />
                <StatCard title="Avg. KPI Progress" value={`${avgKpiProgress.toFixed(0)}%`} icon={<ArrowTrendingUpIcon className="w-6 h-6 text-yellow-600" />} />
            </div>

             {/* AI Report Section */}
            <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                        <GrantAiIcon className="w-6 h-6 mr-3 text-purple-500"/> AI Impact Assessment
                    </h2>
                    <Button variant="secondary" onClick={handleGenerateReport} disabled={isGenerating}>
                         {isGenerating ? 'Generating...' : 'Generate Report'}
                    </Button>
                </div>
                <div className="mt-4 pt-4 border-t">
                    {isGenerating ? (
                        <div className="flex justify-center items-center py-8">
                            <LoadingSpinner text="The AI is analyzing your project data..." />
                        </div>
                    ) : generatedReport ? (
                        <div>
                             <div 
                                className="prose prose-sm max-w-none prose-h3:mt-4 prose-h3:mb-2 prose-ul:pl-5"
                                dangerouslySetInnerHTML={{ __html: renderMarkdown(generatedReport) }}
                            />
                             <div className="mt-4 pt-4 border-t flex items-center justify-end space-x-2">
                                <Button variant="outline" size="sm" onClick={handleShare} disabled={isGenerating} leftIcon={<ShareIcon className="w-4 h-4" />}>Share</Button>
                                <Button variant="outline" size="sm" onClick={handleCopy} disabled={isGenerating} leftIcon={<CopyIcon className="w-4 h-4" />}>Copy Text</Button>
                                <Button variant="outline" size="sm" onClick={() => window.print()} disabled={isGenerating} leftIcon={<PrintIcon className="w-4 h-4" />}>Print</Button>
                            </div>
                        </div>
                    ) : (
                        <p className="text-sm text-center text-gray-500 py-8">Click "Generate Report" to get AI-powered insights on your project's impact.</p>
                    )}
                </div>
            </div>

            {/* Main Dashboard Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column */}
              <div className="lg:col-span-2 space-y-8">
                <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
                    <h2 className="text-xl font-semibold text-gray-700 mb-4">Quantitative Deep-Dive</h2>
                    <KpiProgressTable kpiProgressData={kpiProgressData} />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6">
                        <DonutChart title="Task Status" data={taskStatusData} />
                        <BarChartPlaceholder title="Budget Overview" data={{ budget: budgetAmount, spent: totalSpent }} currency={project.budget?.currency || 'INR'} />
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
                    <h2 className="text-xl font-semibold text-gray-700 mb-4 flex items-center"><TrophyIcon className="w-6 h-6 mr-2"/>Milestone Progress</h2>
                    <div className="space-y-4">
                        {milestoneProgress.length > 0 ? milestoneProgress.map(m => (
                            <div key={m.id}>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="font-medium text-gray-800">{m.title}</span>
                                    <span className="font-semibold text-gray-600">{m.progress.toFixed(0)}%</span>
                                </div>
                                <div className="w-full bg-slate-200 rounded-full h-2"><div className="bg-purple-600 h-2 rounded-full" style={{ width: `${m.progress}%` }}></div></div>
                            </div>
                        )) : <p className="text-sm text-center text-gray-500 py-6">No milestones defined for this project.</p>}
                    </div>
                </div>
                 <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold text-gray-700 flex items-center"><ChatBubbleLeftRightIcon className="w-6 h-6 mr-2"/>Qualitative Insights</h2>
                        <div className="flex gap-2">
                             <Button variant="outline" size="sm" onClick={() => setIsRecommendationModalOpen(true)} leftIcon={<LightBulbIcon className="w-4 h-4"/>}>Add Suggestion</Button>
                            <Button variant="outline" size="sm" onClick={() => setIsTestimonialModalOpen(true)} leftIcon={<PlusIcon className="w-4 h-4"/>}>Add Story</Button>
                        </div>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div>
                            <h3 className="font-semibold text-gray-600 mb-2">Beneficiary Stories</h3>
                             <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                                 {project.testimonials.length > 0 ? project.testimonials.map(t => (
                                     <blockquote key={t.id} className="p-4 bg-slate-50 border-l-4 border-sky-300">
                                         <p className="italic text-gray-600">"{t.quote}"</p>
                                         <footer className="text-sm text-gray-800 font-semibold mt-2">- {t.name}, <span className="text-gray-500 font-normal">{t.role}</span></footer>
                                     </blockquote>
                                 )) : <p className="text-center text-sm text-gray-500 py-6">No stories recorded yet.</p>}
                             </div>
                         </div>
                         <div>
                             <h3 className="font-semibold text-gray-600 mb-2">Team Recommendations</h3>
                             <ul className="space-y-3 list-disc list-inside max-h-96 overflow-y-auto pr-2">
                                 {project.recommendations.length > 0 ? project.recommendations.map(r => (
                                     <li key={r.id} className="text-sm text-gray-700">{r.text}</li>
                                 )) : <p className="text-center text-sm text-gray-500 py-6">No recommendations added yet.</p>}
                             </ul>
                         </div>
                     </div>
                </div>
              </div>
              
              {/* Right Column */}
              <div className="lg:col-span-1 space-y-8">
                <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
                    <h2 className="text-xl font-semibold text-gray-700 mb-4">Strategic Alignment</h2>
                    {/* MOU Alignment */}
                    {linkedMOU && (
                         <div className="mb-4">
                            <h3 className="font-semibold text-gray-600 mb-2 flex items-center"><HandshakeIcon className="w-5 h-5 mr-2" />MOU Deliverables</h3>
                            <div className="space-y-3">
                                {deliverableProgress.length > 0 ? deliverableProgress.map(d => (
                                    <div key={d.id}>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="font-medium text-gray-800">{d.title}</span>
                                            <span className="font-semibold text-gray-600">{d.progress.toFixed(0)}%</span>
                                        </div>
                                        <div className="w-full bg-slate-200 rounded-full h-2"><div className="bg-green-600 h-2 rounded-full" style={{ width: `${d.progress}%` }}></div></div>
                                    </div>
                                )) : <p className="text-xs text-gray-500">No specific deliverables from the MOU are linked to this project.</p>}
                            </div>
                        </div>
                    )}
                    {/* SDG Alignment */}
                     <div className={linkedMOU ? 'pt-4 border-t' : ''}>
                        <h3 className="font-semibold text-gray-600 mb-3 flex items-center"><GlobeAltIcon className="w-5 h-5 mr-2" />SDG Alignment</h3>
                        <div className="flex flex-wrap gap-3">
                            {project.sdgIds.length > 0 ? project.sdgIds.map(id => {
                                const goal = SDG_GOALS.find(g => g.id === id);
                                if(!goal) return null;
                                return (
                                    <div key={id} className="flex items-center space-x-2" title={`SDG ${goal.id}: ${goal.name}`}>
                                        <SdgIcon color={goal.color} className="w-8 h-8"/>
                                        <span className="text-sm font-medium">SDG {id}</span>
                                    </div>
                                )
                            }) : <p className="text-sm text-gray-500">No SDGs linked.</p>}
                        </div>
                     </div>
                </div>
              </div>
            </div>

            {/* Modals */}
            {isTestimonialModalOpen && (
                <TestimonialModal 
                    isOpen={isTestimonialModalOpen}
                    onClose={() => setIsTestimonialModalOpen(false)}
                    onSave={handleSaveTestimonial}
                />
            )}
             {isRecommendationModalOpen && (
                <RecommendationModal 
                    isOpen={isRecommendationModalOpen}
                    onClose={() => setIsRecommendationModalOpen(false)}
                    onSave={handleSaveRecommendation}
                />
            )}
        </div>
    );
};

export default ProjectImpactDashboardPage;