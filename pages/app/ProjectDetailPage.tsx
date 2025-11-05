import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Project, Task, MOU, Expense, Risk, Milestone, sanitizeProject, ProjectUpdate, Activity, KpiContribution, LogFrame, KPI, Testimonial, Recommendation, ProjectTemplate } from '../../components/app/ProjectFormModal';
import KanbanBoard from '../../components/app/KanbanBoard';
import RiskRegister from '../../components/app/RiskRegister';
import TaskFormModal from '../../components/app/TaskFormModal';
import ExpenseFormModal from '../../components/app/ExpenseFormModal';
import Button from '../../components/Button';
import PlusIcon from '../../components/icons/PlusIcon';
import ArrowUpRightIcon from '../../components/icons/ArrowUpRightIcon';
import KpiProgressTable, { KpiProgressDataItem } from '../../components/app/KpiProgressTable';
import EditIcon from '../../components/icons/EditIcon';
import ProjectFormModal from '../../components/app/ProjectFormModal';
import EvidenceHub from '../../components/app/EvidenceHub';
import { format, differenceInDays, formatDistanceToNow, compareDesc, startOfToday, parseISO, addMonths, subMonths } from 'date-fns';
import { useToast } from '../../contexts/ToastContext';
import { User, useAuth } from '../../contexts/AuthContext';
import ProjectUpdateFormModal from '../../components/app/ProjectUpdateFormModal';
import QualitativeInsightsWidget from '../../components/app/QualitativeInsightsWidget';
import TestimonialModal from '../../components/app/TestimonialModal';
import RecommendationModal from '../../components/app/RecommendationModal';
import LightBulbIcon from '../../components/icons/LightBulbIcon';
import LoadingSpinner from '../../components/app/LoadingSpinner';
import { getAIProjectHealthAnalysis } from '../../services/geminiService';
import { renderMarkdown } from '../../utils/markdownRenderer';
import GanttChartView from '../../components/app/GanttChartView';
import FinancialsWidget from '../../components/app/FinancialsWidget';
import { useNotifications } from '../../contexts/NotificationContext';
import ActivityLogModal from '../../components/app/ActivityLogModal';
import ActivityCard from '../../components/app/ActivityCard';
import { PERMISSIONS } from '../../services/permissionService';
import PermissionDeniedPage from './PermissionDeniedPage';
import TaskListItem from '../../components/app/TaskListItem';
import HandshakeIcon from '../../components/icons/HandshakeIcon';
import AvatarStack from '../../components/app/AvatarStack';
import { SDG_GOALS } from '../../components/app/SdgGoals';
import GlobeAltIcon from '../../components/icons/GlobeAltIcon';
import KanbanIcon from '../../components/icons/KanbanIcon';
import ListBulletIcon from '../../components/icons/ListBulletIcon';
import GanttChartIcon from '../../components/icons/GanttChartIcon';
import TaskBreakdownWidget from '../../components/app/TaskBreakdownWidget';
import DocumentTextIcon from '../../components/icons/DocumentTextIcon';
import CategoryIcon from '../../components/icons/CategoryIcon';
import UsersIcon from '../../components/icons/UsersIcon';
import TeamWorkloadWidget from '../../components/app/TeamWorkloadWidget';
import ProjectUpdatesWidget from '../../components/app/ProjectUpdatesWidget';
import MilestonesWidget from '../../components/app/MilestonesWidget';
import ClipboardDocumentCheckIcon from '../../components/icons/ClipboardDocumentCheckIcon';
import ClockIcon from '../../components/icons/ClockIcon';
import StatCard from '../../components/app/StatCard';
import BudgetIcon from '../../components/icons/BudgetIcon';
import ExclamationTriangleIcon from '../../components/icons/ExclamationTriangleIcon';
import Avatar from '../../components/app/Avatar';
import ChevronLeftIcon from '../../components/icons/ChevronLeftIcon';
import ChevronRightIcon from '../../components/icons/ChevronRightIcon';
import MilestoneFormModal from '../../components/app/MilestoneFormModal';
import { apiClient } from '../../utils/apiClient';

const getStatusChipClass = (status: 'Ongoing' | 'Completed' | 'Planning') => {
  switch (status) {
    case 'Ongoing': return 'bg-green-100 text-green-800';
    case 'Completed': return 'bg-blue-100 text-blue-800';
    case 'Planning': return 'bg-yellow-100 text-yellow-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const InfoCard: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div className="bg-white p-5 rounded-lg shadow-sm border border-slate-200">
        <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2 text-md flex items-center">
            {icon}
            <span className="ml-2">{title}</span>
        </h3>
        {children}
    </div>
);

const DetailItem: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
    <div>
        <span className="font-medium text-gray-500 block text-sm">{label}</span>
        <div className="text-gray-800 text-sm mt-0.5">{children}</div>
    </div>
);


const ProjectDetailPage: React.FC = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const { showToast } = useToast();
    const { user: currentUser, can } = useAuth();
    const { addNotification } = useNotifications();
    
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
    const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
    const [isTestimonialModalOpen, setIsTestimonialModalOpen] = useState(false);
    const [isRecommendationModalOpen, setIsRecommendationModalOpen] = useState(false);
    const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
    const [isMilestoneModalOpen, setIsMilestoneModalOpen] = useState(false);
    const [editingMilestone, setEditingMilestone] = useState<Milestone | null>(null);

    const [isLoading, setIsLoading] = useState(true);
    const [project, setProject] = useState<Project | null>(null);
    const [allMous, setAllMous] = useState<MOU[]>([]);
    const [allUsers, setAllUsers] = useState<User[]>([]);
    const [logframe, setLogframe] = useState<LogFrame | null>(null);
    const [orgSettings, setOrgSettings] = useState<{ logoUrl?: string } | null>(null);
    const [projectTemplates, setProjectTemplates] = useState<ProjectTemplate[]>([]);


    const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
    const [isGeneratingAnalysis, setIsGeneratingAnalysis] = useState(false);
    
    const [taskView, setTaskView] = useState<'board' | 'list' | 'timeline'>('board');
    const [currentKanbanMonth, setCurrentKanbanMonth] = useState(new Date());

    const isProjectMember = useMemo(() => {
        if (!project || !currentUser) return false;
        if (can(PERMISSIONS.PROJECT_VIEW_ALL)) return true;
        return project.ownerId === currentUser.id || (project.teamMemberIds || []).includes(currentUser.id);
    }, [project, currentUser, can]);
    
    const loadData = useCallback(async () => {
        try {
            const savedUsers = localStorage.getItem('opaims-users');
            if (savedUsers) setAllUsers(JSON.parse(savedUsers));

            const savedOrgSettings = localStorage.getItem('opaims-org-settings');
            if (savedOrgSettings) setOrgSettings(JSON.parse(savedOrgSettings));

            const savedTemplates = localStorage.getItem('opaims-project-templates');
            if (savedTemplates) setProjectTemplates(JSON.parse(savedTemplates));

            if (projectId) {
                const { data: projectData } = await apiClient(`/projects/${projectId}`);
                const sanitized = projectData ? sanitizeProject(projectData) : null;
                setProject(sanitized);

                const savedLogframes = localStorage.getItem('opaims-logframes');
                if (savedLogframes) {
                    const logframesList: LogFrame[] = JSON.parse(savedLogframes);
                    setLogframe(logframesList.find(lf => lf.projectId === projectId) || null);
                }

                const savedMous = localStorage.getItem('opaims-mous');
                setAllMous(savedMous ? JSON.parse(savedMous) : []);
            }
        } catch (error) {
            showToast(error instanceof Error ? error.message : "Error loading data.", "error");
            setProject(null);
        }
    }, [projectId, showToast]);
    
    useEffect(() => {
        setIsLoading(true);
        loadData().finally(() => setIsLoading(false));
    }, [loadData]);
    
    const { projectManager, organizationAdmin, organizationName } = useMemo(() => {
        if (!project || !allUsers.length) return { projectManager: null, organizationAdmin: null, organizationName: '' };
        
        const pm = allUsers.find(u => u.id === project.ownerId);
        if (!pm) return { projectManager: null, organizationAdmin: null, organizationName: project.name || 'Unknown Organization' };

        const orgName = pm.organizationName;
        const admin = allUsers.find(u => u.organizationName === orgName && u.role === 'ngo_admin');

        return {
            projectManager: pm,
            organizationAdmin: admin || null,
            organizationName: orgName
        };
    }, [project, allUsers]);
    
    const updateProject = async (updatedProjectData: Project) => {
        if (!projectId) return;
        try {
            const { data: responseData } = await apiClient(`/projects/${projectId}`, {
                method: 'PUT',
                body: updatedProjectData,
            });
            const sanitized = sanitizeProject(responseData);
            setProject(sanitized);

            // Also update localStorage for any components that still rely on it
            const savedProjects = localStorage.getItem('opaims-projects');
            const allProjects: Project[] = savedProjects ? JSON.parse(savedProjects) : [];
            const updatedAllProjects = allProjects.map(p => p.id === projectId ? sanitized : p);
            localStorage.setItem('opaims-projects', JSON.stringify(updatedAllProjects));
            window.dispatchEvent(new Event('storage'));

        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Failed to save changes.', 'error');
            loadData(); // Revert optimistic changes on failure
            throw error;
        }
    };

    const handleSaveTask = async (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'> | Task) => {
        if (!project) return;
        let updatedTasks: Task[];
        const isEditing = 'id' in taskData;
        
        if (isEditing) {
            const oldTask = project.tasks.find((t: Task) => t.id === taskData.id);
            const updatedTask = { ...oldTask, ...taskData, updatedAt: new Date().toISOString() };
            updatedTasks = project.tasks.map((t: Task) => t.id === taskData.id ? updatedTask : t);
            if (updatedTask.assigneeId && updatedTask.assigneeId !== oldTask?.assigneeId) {
                 addNotification({ userId: updatedTask.assigneeId, type: 'task_assigned', message: `${currentUser?.fullName} assigned you: "${updatedTask.title}"`, link: `/app/projects/${projectId}`, triggeredByUserId: currentUser?.id });
            }
        } else {
            const newTask: Task = { ...taskData, id: `task-${Date.now()}`, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() } as Task;
            updatedTasks = [...project.tasks, newTask];
            if (newTask.assigneeId) {
                 addNotification({ userId: newTask.assigneeId, type: 'task_assigned', message: `${currentUser?.fullName} assigned you a new task: "${newTask.title}"`, link: `/app/projects/${projectId}`, triggeredByUserId: currentUser?.id });
            }
        }
        
        try {
            await updateProject({ ...project, tasks: updatedTasks });
            showToast(isEditing ? 'Task updated!' : 'Task created!', 'success');
            setIsTaskModalOpen(false);
            setEditingTask(null);
        } catch(e) { /* error toast handled in updateProject */ }
    };

     const handleToggleTaskComplete = async (taskId: string) => {
        if (!project) return;
        const updatedTasks = project.tasks.map(task => {
            if (task.id === taskId) {
                const newStatus: 'To Do' | 'Done' = task.status === 'Done' ? 'To Do' : 'Done';
                return { ...task, status: newStatus, updatedAt: new Date().toISOString() };
            }
            return task;
        });
        await updateProject({ ...project, tasks: updatedTasks });
    };
    
    const handleUpdateTask = useCallback(async (taskId: string, updates: Partial<Task>) => {
        if (!project) return;
        const updatedTasks = project.tasks.map(task => {
            if (task.id === taskId) {
                const updatedTask = { ...task, ...updates, updatedAt: new Date().toISOString() };
                if (updates.dueDate !== undefined && task.status === 'Done') {
                    updatedTask.status = 'To Do';
                }
                return updatedTask;
            }
            return task;
        });
        await updateProject({ ...project, tasks: updatedTasks });
    }, [project]);

    const handleSaveProject = async (data: Project) => { 
        try {
            await updateProject(data); 
            showToast('Project details saved!', 'success'); 
            setIsProjectModalOpen(false);
        } catch(e) {}
    };

    const handleSaveExpense = async (expenseData: Omit<Expense, 'id' | 'currency'>, projId: string) => { 
        if (!project) return; 
        const newExpense: Expense = { ...expenseData, id: `exp-${Date.now()}`, currency: project.budget?.currency || 'USD' } as Expense; 
        try {
            await updateProject({ ...project, expenses: [...project.expenses, newExpense] }); 
            showToast('Expense logged!', 'success'); 
            setIsExpenseModalOpen(false); 
        } catch(e){}
    };
    const handleSaveUpdate = async (updateData: Omit<ProjectUpdate, 'id'|'authorId'|'createdAt'>) => { 
        if (!currentUser || !project) return; 
        const newUpdate: ProjectUpdate = { ...updateData, id: `update-${Date.now()}`, authorId: currentUser.id, createdAt: new Date().toISOString() }; 
        try {
            await updateProject({ ...project, updates: [newUpdate, ...(project.updates || [])] });
            showToast('Update posted!', 'success'); 
            setIsUpdateModalOpen(false); 
        } catch(e) {}
    };
    const handleSaveActivity = async (activityData: Partial<Activity>) => { 
        if (!currentUser || !project) return; 
        let updatedActivities; 
        if (activityData.id) { 
            updatedActivities = project.activities.map((act: Activity) => act.id === activityData.id ? { ...act, ...activityData } as Activity : act);
        } else { 
            const newActivity: Activity = { ...activityData, id: `act-${Date.now()}`, projectId: project.id, createdBy: currentUser.id, createdAt: new Date().toISOString(), kpiContributions: activityData.kpiContributions || [], evidenceUrls: activityData.evidenceUrls || [] } as Activity; 
            updatedActivities = [newActivity, ...(project.activities || [])]; 
        } 
        try {
            await updateProject({ ...project, activities: updatedActivities });
            showToast(activityData.id ? 'Activity updated!' : 'Activity logged!', 'success'); 
            setIsActivityModalOpen(false); 
            setEditingActivity(null);
        } catch(e) {}
    };
    const handleSaveTestimonial = async (testimonial: Omit<Testimonial, 'id'>) => { 
        if (project) { 
            const newTestimonial = { ...testimonial, id: `test-${Date.now()}`}; 
            try {
                await updateProject({...project, testimonials: [...project.testimonials, newTestimonial]});
                showToast('Testimonial added successfully.', 'success'); 
                setIsTestimonialModalOpen(false); 
            } catch(e){}
        } 
    };
    const handleSaveRecommendation = async (recommendation: Omit<Recommendation, 'id'>) => { 
        if(project) { 
            const newRecommendation = { ...recommendation, id: `rec-${Date.now()}` }; 
            try {
                await updateProject({...project, recommendations: [...project.recommendations, newRecommendation] });
                showToast('Recommendation added successfully.', 'success'); 
                setIsRecommendationModalOpen(false);
            } catch(e) {}
        } 
    }
    const handleAddRisk = async (risk: Omit<Risk, 'id'>) => { 
        if (!project) return; 
        try {
            await updateProject({ ...project, risks: [...project.risks, { ...risk, id: `risk-${Date.now()}` }] });
            showToast('Risk logged!', 'success');
        } catch(e) {}
    };
    const handleGenerateAnalysis = async () => { if (!project) return; setIsGeneratingAnalysis(true); setAiAnalysis(null); try { const analysis = await getAIProjectHealthAnalysis(project); setAiAnalysis(analysis); } catch (error) { setAiAnalysis('An error occurred.'); } finally { setIsGeneratingAnalysis(false); } };
    const handleUpdateActivity = async (updatedActivity: Activity) => { if (!project) return; const updatedActivities = project.activities.map(act => act.id === updatedActivity.id ? updatedActivity : act); await updateProject({ ...project, activities: updatedActivities });};

    const handleSaveMilestone = async (milestoneData: Omit<Milestone, 'id' | 'status'> | Milestone) => {
        if (!project) return;
        let updatedMilestones: Milestone[];
        const isEditing = 'id' in milestoneData;
        const linkedTasks = project.tasks.filter(t => (milestoneData.linkedTaskIds || []).includes(t.id));
        const areAllTasksDone = linkedTasks.length > 0 && linkedTasks.every(t => t.status === 'Done');

        let status: Milestone['status'] = 'Upcoming';
        if (linkedTasks.length > 0) {
            status = areAllTasksDone ? 'Completed' : 'In Progress';
        }
        
        if (isEditing) {
            updatedMilestones = project.milestones.map(m => m.id === milestoneData.id ? { ...milestoneData, status } : m);
        } else {
            const newMilestone: Milestone = { ...milestoneData, id: `ms-${Date.now()}`, status } as Milestone;
            updatedMilestones = [...project.milestones, newMilestone];
        }

        try {
            await updateProject({ ...project, milestones: updatedMilestones });
            showToast(isEditing ? 'Milestone updated!' : 'Milestone created!', 'success');
            setIsMilestoneModalOpen(false);
            setEditingMilestone(null);
        } catch (e) {}
    };

    const handleOpenMilestoneModal = (milestone?: Milestone) => {
        setEditingMilestone(milestone || null);
        setIsMilestoneModalOpen(true);
    };

    const linkedMOU = useMemo(() => { if (!project || !project.mouId) return null; return allMous.find(m => m.id === project.mouId) || null; }, [project, allMous]);
    const kpiProgressData = useMemo((): KpiProgressDataItem[] => { if (!project) return []; return project.kpis.map(kpi => { const activityContributions = (project.activities || []).flatMap(a => a.kpiContributions).filter(c => c.kpiId === kpi.id).reduce((sum, c) => sum + c.value, 0); const taskContributions = (project.tasks || []).filter(t => t.status === 'Done').flatMap(t => t.kpiContributions || []).filter(c => c.kpiId === kpi.id).reduce((sum, c) => sum + c.value, 0); const baseline = parseFloat(kpi.baselineValue || '0'); const totalAchieved = baseline + activityContributions + taskContributions; const target = parseFloat(kpi.targetValue || '0'); const progress = target > 0 ? (totalAchieved / target) * 100 : 0; return { ...kpi, achievedValue: totalAchieved, progress: Math.min(100, Math.max(0, progress)), achievedInProject: activityContributions + taskContributions }; }); }, [project]);
    const deliverableProgress = useMemo(() => {
        if (!project || !linkedMOU || !project.mouDeliverableIds) return [];
        const projectProgress = project.tasks.length > 0 ? (project.tasks.filter(t => t.status === 'Done').length / project.tasks.length) * 100 : 0;
        return linkedMOU.deliverables
            .filter(d => project.mouDeliverableIds!.includes(d.id))
            .map(d => ({ ...d, progress: projectProgress }));
    }, [project, linkedMOU]);
    
    const groupedActivities = useMemo(() => {
        if (!project?.activities) return {};
        return (project.activities || [])
            .sort((a, b) => compareDesc(parseISO(a.date), parseISO(b.date)))
            .reduce((acc, activity) => {
                const month = format(parseISO(activity.date), 'MMMM yyyy');
                if (!acc[month]) {
                    acc[month] = [];
                }
                acc[month].push(activity);
                return acc;
            }, {} as Record<string, Activity[]>);
    }, [project?.activities]);

    if (isLoading) return <div className="flex h-full w-full items-center justify-center"><LoadingSpinner text="Loading project details..." /></div>;
    if (!project) return <div className="text-center p-8 bg-white rounded-lg shadow-md"><h1 className="text-2xl font-bold text-red-600">Project Not Found</h1><Button onClick={() => navigate('/app/projects')} className="mt-6">Go to Projects</Button></div>;
    if (!isProjectMember) return <PermissionDeniedPage />;

    const teamMembers = (project.teamMemberIds || []).map(id => allUsers.find(u => u.id === id)).filter(Boolean) as User[];
    
    const daysLeft = differenceInDays(parseISO(project.endDate), startOfToday());
    const taskCompletionPercentage = project.tasks.length > 0 ? (project.tasks.filter(t => t.status === 'Done').length / project.tasks.length) * 100 : 0;
    const budgetAmount = project.budget?.amount || 0;
    const totalSpent = project.expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const budgetUtilization = budgetAmount > 0 ? (totalSpent / budgetAmount) * 100 : 0;
    const openRisks = project.risks.filter(r => r.status === 'Open').length;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-3xl font-bold text-gray-800">{project.name}</h1>
                <div className="flex flex-wrap gap-2">
                    {can(PERMISSIONS.PROJECT_EDIT_DETAILS, project) && <Button onClick={() => setIsProjectModalOpen(true)} variant="outline" leftIcon={<EditIcon className="w-5 h-5" />} children="Edit Project"/>}
                    {can(PERMISSIONS.PROJECT_VIEW_IMPACT_DASHBOARD, project) && <Button onClick={() => navigate(`/app/projects/${projectId}/impact`)} variant="primary" leftIcon={<ArrowUpRightIcon className="w-5 h-5" />} children="Impact Dashboard"/>}
                </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Days Left" value={daysLeft >= 0 ? daysLeft.toString() : 'Overdue'} icon={<ClockIcon className="w-6 h-6 text-yellow-600" />} />
                <StatCard title="Budget Utilization" value={`${budgetUtilization.toFixed(0)}%`} icon={<BudgetIcon className="w-6 h-6 text-green-600" />} />
                <StatCard title="Task Completion" value={`${taskCompletionPercentage.toFixed(0)}%`} icon={<ClipboardDocumentCheckIcon className="w-6 h-6 text-blue-600" />} />
                <StatCard title="Open Risks" value={openRisks.toString()} icon={<ExclamationTriangleIcon className="w-6 h-6 text-red-600" />} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 space-y-6">
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
                             <h3 className="text-xl font-bold text-gray-800">Tasks</h3>
                             <div className="flex items-center gap-2">
                                {taskView === 'board' && (
                                    <div className="flex items-center gap-2">
                                        <Button variant="outline" size="sm" onClick={() => setCurrentKanbanMonth(prev => subMonths(prev, 1))}>
                                            <ChevronLeftIcon className="w-4 h-4" />
                                        </Button>
                                        <span className="font-semibold text-gray-700 w-32 text-center">{format(currentKanbanMonth, 'MMMM yyyy')}</span>
                                        <Button variant="outline" size="sm" onClick={() => setCurrentKanbanMonth(prev => addMonths(prev, 1))}>
                                            <ChevronRightIcon className="w-4 h-4" />
                                        </Button>
                                    </div>
                                )}
                                <div className="flex space-x-1 p-1 bg-slate-100 rounded-lg">
                                    <button onClick={() => setTaskView('board')} className={`p-1.5 rounded-md ${taskView === 'board' ? 'bg-white shadow' : ''}`}><KanbanIcon className="w-5 h-5"/></button>
                                    <button onClick={() => setTaskView('list')} className={`p-1.5 rounded-md ${taskView === 'list' ? 'bg-white shadow' : ''}`}><ListBulletIcon className="w-5 h-5"/></button>
                                    <button onClick={() => setTaskView('timeline')} className={`p-1.5 rounded-md ${taskView === 'timeline' ? 'bg-white shadow' : ''}`}><GanttChartIcon className="w-5 h-5"/></button>
                                </div>
                                {can(PERMISSIONS.PROJECT_MANAGE_TASKS, project) && <Button size="sm" variant="secondary" onClick={() => setIsTaskModalOpen(true)} leftIcon={<PlusIcon className="w-4 h-4"/>}>Add Task</Button>}
                             </div>
                        </div>
                        <div className="min-h-[400px]">
                            {taskView === 'board' && <KanbanBoard project={project} onUpdateTask={handleUpdateTask} onEditTask={(task) => { setEditingTask(task); setIsTaskModalOpen(true); }} allUsers={allUsers} />}
                            {taskView === 'list' && <div className="max-h-[600px] overflow-y-auto"><div className="divide-y divide-slate-100">{project.tasks.map(task => <TaskListItem key={task.id} task={task} onEditTask={(t) => {setEditingTask(t); setIsTaskModalOpen(true);}} onToggleComplete={() => handleToggleTaskComplete(task.id)} users={allUsers}/>)}</div></div>}
                            {taskView === 'timeline' && <GanttChartView project={project}/>}
                        </div>
                    </div>

                     <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-gray-800">Activity Log</h3>
                            {can(PERMISSIONS.PROJECT_MANAGE_ACTIVITIES, project) && (
                                <Button size="sm" variant="secondary" onClick={() => setIsActivityModalOpen(true)} leftIcon={<PlusIcon className="w-4 h-4"/>}>
                                    Log Activity
                                </Button>
                            )}
                        </div>
                        <div className="space-y-6 max-h-[600px] overflow-y-auto pr-2">
                            {Object.keys(groupedActivities).length === 0 ? (
                                <p className="text-center text-gray-500 py-8">No activities logged yet.</p>
                            ) : (
                                Object.entries(groupedActivities).map(([month, activities]) => (
                                    <div key={month}>
                                        <h4 className="font-semibold text-gray-600 mb-3 pb-2 border-b">{month}</h4>
                                        <div className="space-y-4">
                                            {activities.map(activity => (
                                                <ActivityCard
                                                    key={activity.id}
                                                    activity={activity}
                                                    project={project}
                                                    allUsers={allUsers}
                                                    onUpdateActivity={handleUpdateActivity}
                                                    onEdit={(act) => { setEditingActivity(act); setIsActivityModalOpen(true); }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                        <h3 className="text-xl font-bold text-gray-800 mb-4">Key Performance Indicators</h3>
                        <KpiProgressTable kpiProgressData={kpiProgressData} />
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                        <h3 className="text-xl font-bold text-gray-800 flex items-center"><LightBulbIcon className="w-6 h-6 mr-3 text-yellow-400"/>AI Project Health Analysis</h3>
                        <div className="text-right -mt-8"><Button size="sm" variant="secondary" onClick={handleGenerateAnalysis} disabled={isGeneratingAnalysis}>{isGeneratingAnalysis ? 'Analyzing...' : 'Analyze Now'}</Button></div>
                        {isGeneratingAnalysis && <div className="flex justify-center py-8"><LoadingSpinner text="Analyzing project data..." /></div>}
                        {aiAnalysis && !isGeneratingAnalysis && <div className="mt-4 prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: renderMarkdown(aiAnalysis) }}/>}
                        {!aiAnalysis && !isGeneratingAnalysis && <p className="text-sm text-center text-gray-500 py-8">Click "Analyze Now" for AI-powered insights.</p>}
                    </div>
                </div>

                <div className="lg:col-span-4 space-y-6">
                    <InfoCard title="Key Details" icon={<DocumentTextIcon className="w-5 h-5 text-gray-400" />}>
                        <div className="space-y-3">
                            <DetailItem label="Status"><span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${getStatusChipClass(project.status)}`}>{project.status}</span></DetailItem>
                            <DetailItem label="Timeline">{format(new Date(project.startDate), 'PP')} - {format(new Date(project.endDate), 'PP')}</DetailItem>
                            <DetailItem label="Location">{project.geography}</DetailItem>
                            <DetailItem label="Demographics">
                                <span className="font-semibold">{project.demographics.beneficiaryCount.toLocaleString()}</span> Total Beneficiaries
                                {(project.demographics.customFields || []).length > 0 && (
                                    <ul className="list-disc list-inside mt-1 text-xs">
                                        {project.demographics.customFields.map(field => (
                                            <li key={field.id}><span className="font-medium">{field.label}:</span> {field.value}</li>
                                        ))}
                                    </ul>
                                )}
                            </DetailItem>
                            <DetailItem label="Organization">
                                <div className="flex items-center space-x-2">
                                    {orgSettings?.logoUrl ? <img src={orgSettings.logoUrl} alt={`${organizationName} Logo`} className="h-6 w-6 rounded-md object-contain" /> : <Avatar name={organizationName} className="h-6 w-6" />}
                                    <span className="font-semibold">{organizationName}</span>
                                </div>
                            </DetailItem>
                            {project.budget?.amount && (<DetailItem label="Budget"><span className="font-semibold">{project.budget.currency} {project.budget.amount.toLocaleString()}</span></DetailItem>)}
                        </div>
                    </InfoCard>

                    <InfoCard title="Team & Stakeholders" icon={<UsersIcon className="w-5 h-5 text-gray-400" />}>
                         <div className="space-y-3 text-sm">
                            {projectManager && <DetailItem label="Project Manager">{projectManager.fullName}</DetailItem>}
                            {teamMembers.length > 0 && <DetailItem label="Team Members"><AvatarStack users={teamMembers} /></DetailItem>}
                            {project.fundingPartner?.name && <DetailItem label="Funding Partner">{project.fundingPartner.name}</DetailItem>}
                         </div>
                    </InfoCard>

                    <InfoCard title="Strategic Alignment" icon={<GlobeAltIcon className="w-5 h-5 text-gray-400" />}>
                         <div className="space-y-3 text-sm">
                            {project.categories && project.categories.length > 0 && (
                                <DetailItem label="Categories">
                                    <div className="flex flex-wrap gap-1.5">
                                        {project.categories.map(cat => <span key={cat} className="px-2 py-0.5 text-xs font-medium bg-slate-100 text-slate-700 rounded-full">{cat}</span>)}
                                    </div>
                                </DetailItem>
                            )}
                            {project.sdgIds && project.sdgIds.length > 0 &&  <DetailItem label="SDGs">
                                <div className="flex flex-wrap gap-1">{project.sdgIds.map(id => { const goal = SDG_GOALS.find(g=>g.id===id); return goal && <div key={id} className="p-0.5 rounded-full border" title={`SDG ${goal.id}: ${goal.name}`} style={{ borderColor: goal.color, backgroundColor: `${goal.color}1A`}}><div style={{backgroundColor: goal.color}} className="w-4 h-4 rounded-full" /></div>})}</div>
                            </DetailItem>}
                        </div>
                    </InfoCard>

                    {linkedMOU && (
                        <InfoCard title="MOU Alignment" icon={<HandshakeIcon className="w-5 h-5 text-gray-400" />}>
                            <div className="space-y-4">
                                <div>
                                    <p className="text-sm font-semibold text-gray-800">{linkedMOU.title}</p>
                                    <p className="text-xs text-gray-500">Partner: {linkedMOU.partnerName}</p>
                                    <Link to={`/app/mou-tracker/${linkedMOU.id}`} className="text-xs font-semibold text-sky-600 hover:underline">View Full MOU</Link>
                                </div>
                                <div>
                                    <h4 className="text-sm font-semibold text-gray-600 mb-2">Linked Deliverables Progress</h4>
                                    <div className="space-y-3">
                                        {deliverableProgress.length > 0 ? deliverableProgress.map(d => (
                                            <div key={d.id}>
                                                <div className="flex justify-between text-xs mb-1">
                                                    <span className="font-medium text-gray-700 truncate pr-2" title={d.title}>{d.title}</span>
                                                    <span className="font-semibold text-gray-600">{d.progress.toFixed(0)}%</span>
                                                </div>
                                                <div className="w-full bg-slate-200 rounded-full h-1.5"><div className="bg-green-600 h-1.5 rounded-full" style={{ width: `${d.progress}%` }}></div></div>
                                            </div>
                                        )) : <p className="text-xs text-gray-500">No specific deliverables linked.</p>}
                                    </div>
                                </div>
                            </div>
                        </InfoCard>
                    )}

                    <MilestonesWidget project={project} onAdd={() => handleOpenMilestoneModal()} onEdit={handleOpenMilestoneModal} />
                    <TaskBreakdownWidget project={project} />
                    <FinancialsWidget project={project} onLogExpense={() => can(PERMISSIONS.PROJECT_MANAGE_BUDGET, project) ? setIsExpenseModalOpen(true) : showToast("No permission.", 'error')} />
                    <QualitativeInsightsWidget risks={project.risks} testimonials={project.testimonials} recommendations={project.recommendations} onAddTestimonial={() => setIsTestimonialModalOpen(true)} onAddRecommendation={() => setIsRecommendationModalOpen(true)} />
                    <EvidenceHub project={project} />
                </div>
            </div>

            {isTaskModalOpen && <TaskFormModal isOpen={isTaskModalOpen} onClose={() => {setIsTaskModalOpen(false); setEditingTask(null);}} onSave={handleSaveTask} taskData={editingTask} project={project} allUsers={allUsers} />}
            {isActivityModalOpen && <ActivityLogModal isOpen={isActivityModalOpen} onClose={() => {setIsActivityModalOpen(false); setEditingActivity(null);}} onSave={(activityData, _projectId) => handleSaveActivity(activityData)} project={project} activityData={editingActivity} />}
            {isExpenseModalOpen && <ExpenseFormModal isOpen={isExpenseModalOpen} onClose={() => setIsExpenseModalOpen(false)} onSave={handleSaveExpense} projectId={project.id} />}
            {isProjectModalOpen && <ProjectFormModal isOpen={isProjectModalOpen} onClose={() => setIsProjectModalOpen(false)} onSave={(data) => handleSaveProject(data as Project)} projectTemplates={projectTemplates} mous={allMous} projectData={project} />}
            {isUpdateModalOpen && <ProjectUpdateFormModal isOpen={isUpdateModalOpen} onClose={() => setIsUpdateModalOpen(false)} onSave={handleSaveUpdate} />}
            {isTestimonialModalOpen && <TestimonialModal isOpen={isTestimonialModalOpen} onClose={() => setIsTestimonialModalOpen(false)} onSave={handleSaveTestimonial} />}
            {isRecommendationModalOpen && <RecommendationModal isOpen={isRecommendationModalOpen} onClose={() => setIsRecommendationModalOpen(false)} onSave={handleSaveRecommendation} />}
            {isMilestoneModalOpen && (
                <MilestoneFormModal
                    isOpen={isMilestoneModalOpen}
                    onClose={() => setIsMilestoneModalOpen(false)}
                    onSave={handleSaveMilestone}
                    milestoneData={editingMilestone}
                    projectTasks={project.tasks}
                />
            )}
        </div>
    );
};

export default ProjectDetailPage;