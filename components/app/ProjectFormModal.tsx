import React, { useState, useEffect, useMemo } from 'react';
import Button from '../Button';
import KpiInputGroup, { KPI } from './KpiInputGroup';
import CloseIcon from '../icons/CloseIcon';
import LightBulbIcon from '../icons/LightBulbIcon';
import PlusIcon from '../icons/PlusIcon';
import { generateDetailedProjectDescription } from '../../services/geminiService';
import SdgSelector from './SdgSelector';
import TrashIcon from '../icons/TrashIcon';
import { useToast } from '../../contexts/ToastContext';
import { User, useAuth } from '../../contexts/AuthContext';
import MultiSelectCheckboxList from './MultiSelectCheckboxList';
import LoadingSpinner from './LoadingSpinner';
import CategorySelector from './CategorySelector';

export type { KPI } from './KpiInputGroup';


// --- NEW/UPDATED DATA MODELS ---

export interface EventComment {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface TeamEvent {
  id: string;
  title: string;
  description?: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  projectIds: string[];
  attendeeIds: string[];
  createdBy: string;
  createdAt: string;
  location?: string;
  timeZone?: string;
  recurrence?: 'none' | 'weekly' | 'monthly';
  comments?: EventComment[];
}

export interface Comment {
    id: string;
    authorId: string;
    text: string;
    createdAt: string;
}

export interface ProjectUpdate {
    id: string;
    authorId: string;
    mood: 'On Track' | 'At Risk' | 'Off Track';
    title: string;
    summary: string;
    createdAt: string;
}

export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  defaultKPIs?: Partial<KPI>[];
  sdgIds?: number[];
  isGlobal?: boolean;
  defaultTasks?: { title: string; category: string; description?: string }[];
  defaultMilestones?: { title: string; description: string }[];
  suggestedMethodology?: string;
}

export interface Subtask {
  id: string;
  title: string;
  isCompleted: boolean;
}

export interface KpiContribution {
  kpiId: string;
  value: number;
}

export interface Activity {
  id: string;
  projectId: string;
  taskId?: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  kpiContributions: KpiContribution[];
  beneficiariesReached?: number;
  evidenceUrls: string[];
  notes?: string;
  aiGeneratedReport?: string;
  aiGeneratedSocialPost?: string;
  createdBy: string; // user ID
  createdAt: string; // ISO string
}


export interface Dependency {
  taskId: string;
  dependsOn: string;
}

export interface Risk {
  id:string;
  description: string;
  impact: 'Low' | 'Medium' | 'High';
  status: 'Open' | 'Mitigating' | 'Closed';
  mitigationPlan: string;
}

export interface Evidence {
  id: string;
  title: string;
  url: string;
  type: 'Image' | 'Document' | 'Link';
  uploadedAt: string;
  linkedToType: 'task' | 'expense' | 'kpi';
  linkedToId: string;
}

export interface Milestone {
    id: string;
    title: string;
    description: string;
    dueDate: string;
    linkedTaskIds: string[];
    status: 'Upcoming' | 'In Progress' | 'Completed';
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'To Do' | 'In Progress' | 'Done';
  assigneeId?: string;
  dueDate?: string;
  subtasks: Subtask[];
  createdAt: string;
  updatedAt: string;
  dependencyIds: string[]; // IDs of tasks this task depends on
  evidenceIds: string[];
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  category?: string;
  comments?: Comment[];
  kpiContributions?: KpiContribution[];
}

export interface MOUDDeliverable {
  id: string;
  title: string;
  description: string;
}

export interface MouActionItem {
    id: string;
    text: string;
    assigneeId?: string;
    dueDate?: string;
    status: 'Pending' | 'Completed';
}

export interface MOU {
  id: string;
  title: string;
  partnerName: string;
  startDate: string;
  endDate: string;
  status: 'Active' | 'Completed' | 'Expired';
  fundingAmount?: number;
  currency?: string;
  documentUrl?: string; // For the uploaded PDF
  deliverables: MOUDDeliverable[];
  actionItems?: MouActionItem[];
  notes?: string;
}

export interface Expense {
  id:string;
  description: string;
  amount: number;
  currency: string;
  date: string;
  category: string;
  receiptUrl: string; // Kept for simplicity, new evidence model is primary
  evidenceId?: string; // Link to the evidence hub
  taskId?: string;
  invoiceId?: string;
  paymentMethod?: 'card' | 'bank_transfer' | 'cash';
}

export interface Testimonial {
  id: string;
  quote: string;
  name: string;
  role: string; // e.g., 'Beneficiary', 'Partner'
}

export interface Recommendation {
  id: string;
  text: string;
}

export interface DemographicField {
    id: string;
    label: string;
    value: string;
}

export interface Project {
  id: string;
  templateId?: string;
  name: string;
  description: string;
  categories?: string[];
  geography: string;
  methodology: string;
  demographics: {
      beneficiaryCount: number;
      customFields: DemographicField[];
  };
  location: string;
  startDate: string;
  endDate: string;
  budget?: {
    amount?: number;
    currency?: string;
  };
  fundingPartner?: {
    name: string;
    logoUrl?: string;
  };
  kpis: KPI[];
  tasks: Task[];
  expenses: Expense[];
  status: 'Ongoing' | 'Completed' | 'Planning';
  ownerId?: string;
  teamMemberIds?: string[];
  mouId?: string;
  mouDeliverableIds?: string[];
  risks: Risk[];
  milestones: Milestone[];
  evidence: Evidence[];
  testimonials: Testimonial[];
  recommendations: Recommendation[];
  sdgIds: number[];
  updates?: ProjectUpdate[];
  activities: Activity[];
}

export interface LogFrameIndicator {
    id: string;
    text: string;
    meansOfVerification: string;
    linkedKpiIds?: string[];
}

export interface LogFrameRow {
    id: string;
    parentId: string | null;
    level: 'goal' | 'outcome' | 'output' | 'activity';
    summary: string;
    indicators: LogFrameIndicator[];
    assumptions: string;
    status?: 'Awaiting' | 'On Track' | 'At Risk' | 'Off Track';
    linkedTaskIds?: string[];
}

export interface LogFrame {
    id: string;
    projectId: string;
    projectName: string;
    title: string;
    rows: LogFrameRow[];
}


// --- DATA SANITIZATION ---

export const sanitizeMOU = (mou: any): MOU => {
    return {
        ...mou,
        deliverables: mou.deliverables || [],
        actionItems: mou.actionItems || [],
        notes: mou.notes || '',
        fundingAmount: mou.fundingAmount || 0,
        currency: mou.currency || 'INR',
    };
};


export const sanitizeProject = (project: any): Project => {
    const sanitized: Project = {
        id: project.id || '',
        name: project.name || '',
        description: project.description || '',
        geography: project.geography || '',
        methodology: project.methodology || '',
        location: project.location || '',
        startDate: project.startDate || '',
        endDate: project.endDate || '',
        status: project.status || 'Planning',
        ...project, // Spread the original project to keep its values
        categories: project.categories || (project.category ? [project.category] : []), // Handle legacy single category
        demographics: project.demographics || { beneficiaryCount: 0, customFields: [] },
        budget: project.budget || { amount: 0, currency: 'USD' },
        fundingPartner: project.fundingPartner || undefined,
        ownerId: project.ownerId || undefined,
        teamMemberIds: project.teamMemberIds || [],
        kpis: project.kpis || [],
        tasks: (project.tasks || []).map((task: any) => ({
            ...task,
            assigneeId: task.assigneeId || undefined,
            priority: task.priority || 'Medium',
            subtasks: task.subtasks || [],
            dependencyIds: task.dependencyIds || [],
            evidenceIds: task.evidenceIds || [],
            comments: task.comments || [],
            kpiContributions: task.kpiContributions || []
        })),
        expenses: project.expenses || [],
        risks: project.risks || [],
        milestones: project.milestones || [],
        evidence: project.evidence || [],
        testimonials: project.testimonials || [],
        recommendations: project.recommendations || [],
        sdgIds: project.sdgIds || [],
        updates: project.updates || [],
        activities: (project.activities || []).map((activity: any) => ({
            ...activity,
            kpiContributions: activity.kpiContributions || [],
            evidenceUrls: activity.evidenceUrls || [],
            aiGeneratedReport: activity.aiGeneratedReport || undefined,
            aiGeneratedSocialPost: activity.aiGeneratedSocialPost || undefined,
        })),
        mouDeliverableIds: project.mouDeliverableIds || [],
    };
    
    // Deeper sanitization for nested objects
    sanitized.demographics.customFields = sanitized.demographics.customFields || [];

    // remove deprecated fields if they exist from old localStorage
    delete (sanitized as any).owner;
    delete (sanitized as any).team;
    delete (sanitized as any).mouDeliverableId;
    delete (sanitized as any).category;
    sanitized.tasks.forEach(t => {
      delete (t as any).assigneeName
    });
    
    if(project.updates && project.updates.some((u:any) => u.author)) {
      sanitized.updates = project.updates.map((u:any) => {
        const { author, ...rest } = u;
        return { ...rest, authorId: u.authorId || u.author };
      });
    }
     sanitized.tasks.forEach(t => {
      if(t.comments && t.comments.some((c:any) => c.author)) {
        t.comments = t.comments.map((c:any) => {
            const { author, ...rest } = c;
            return { ...rest, authorId: c.authorId || c.author };
        });
      }
    });

    // Fix for invalid dates causing page crashes
    if (!sanitized.startDate || isNaN(new Date(sanitized.startDate).getTime())) {
        sanitized.startDate = new Date().toISOString().split('T')[0];
    }
    if (!sanitized.endDate || isNaN(new Date(sanitized.endDate).getTime()) || new Date(sanitized.endDate) < new Date(sanitized.startDate)) {
        const tempEndDate = new Date(sanitized.startDate);
        tempEndDate.setMonth(tempEndDate.getMonth() + 6);
        sanitized.endDate = tempEndDate.toISOString().split('T')[0];
    }

    return sanitized;
};


// --- MODAL COMPONENT ---

interface ProjectFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (projectData: Project | Omit<Project, 'id' | 'status'>) => void;
  projectData?: Project | null;
  projectTemplates: ProjectTemplate[];
  mous: MOU[];
}

const PREDEFINED_CATEGORIES = [
    'Education & Literacy',
    'Healthcare & Sanitation',
    'Livelihood & Skill Development',
    'Women Empowerment',
    'Environmental Sustainability',
    'Water Conservation',
    'Disaster Relief & Rehabilitation',
    'Child Welfare & Protection',
    'Rural Development',
    'Arts & Culture',
    'Sports for Development',
    'Technology for Good',
];


const ProjectFormModal: React.FC<ProjectFormModalProps> = ({ isOpen, onClose, onSave, projectData, projectTemplates, mous }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [geography, setGeography] = useState('');
  const [methodology, setMethodology] = useState('');
  const [beneficiaryCount, setBeneficiaryCount] = useState<number>(0);
  const [customFields, setCustomFields] = useState<DemographicField[]>([]);
  const [location, setLocation] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [budgetAmount, setBudgetAmount] = useState<string>('');
  const [budgetCurrency, setBudgetCurrency] = useState('INR');
  const [kpis, setKpis] = useState<KPI[]>([{ id: `kpi-${Date.now()}`, name: '', description: '', unit: '', targetValue: '', baselineValue: '', targetDate: '' }]);
  const [sdgIds, setSdgIds] = useState<number[]>([]);
  const [mouId, setMouId] = useState<string | undefined>(undefined);
  const [mouDeliverableIds, setMouDeliverableIds] = useState<string[]>([]);
  const [teamMemberIds, setTeamMemberIds] = useState<string[]>([]);
  const [ownerId, setOwnerId] = useState<string | undefined>(undefined);
  const [isFunded, setIsFunded] = useState(false);
  const [fundingPartnerName, setFundingPartnerName] = useState('');
  const [fundingPartnerLogoUrl, setFundingPartnerLogoUrl] = useState('');
  
  // Template state
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');

  // AI Generation State
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
  const [aiForm, setAiForm] = useState({ theme: '', location: '', beneficiaries: '', activities: '' });

  // Template-derived state (not shown in UI but passed on save)
  const [defaultTasks, setDefaultTasks] = useState<Task[]>([]);
  const [defaultMilestones, setDefaultMilestones] = useState<Milestone[]>([]);
  
  // User data for team selection
  const [allUsers, setAllUsers] = useState<User[]>([]);

  useEffect(() => {
    const savedUsers = localStorage.getItem('opaims-users');
    if (savedUsers) setAllUsers(JSON.parse(savedUsers));
  }, [isOpen]);

  const resetForm = () => {
    setName('');
    setDescription('');
    setCategories([]);
    setGeography('');
    setMethodology('');
    setBeneficiaryCount(0);
    setCustomFields([]);
    setLocation('');
    setStartDate('');
    setEndDate('');
    setBudgetAmount('');
    setBudgetCurrency('INR');
    setKpis([{ id: `kpi-${Date.now()}`, name: '', description: '', unit: '', targetValue: '', baselineValue: '', targetDate: '' }]);
    setSelectedTemplateId('');
    setSdgIds([]);
    setMouId(undefined);
    setMouDeliverableIds([]);
    setTeamMemberIds([]);
    setOwnerId(user?.id);
    setIsFunded(false);
    setFundingPartnerName('');
    setFundingPartnerLogoUrl('');
    setDefaultTasks([]);
    setDefaultMilestones([]);
  };

  useEffect(() => {
    if (isOpen) {
      if (projectData) {
        setName(projectData.name);
        setDescription(projectData.description);
        setCategories(projectData.categories || []);
        setGeography(projectData.geography);
        setMethodology(projectData.methodology);
        setBeneficiaryCount(projectData.demographics.beneficiaryCount || 0);
        setCustomFields(projectData.demographics.customFields || []);
        setLocation(projectData.location);
        setStartDate(projectData.startDate);
        setEndDate(projectData.endDate);
        setBudgetAmount(projectData.budget?.amount?.toString() || '');
        setBudgetCurrency(projectData.budget?.currency || 'INR');
        setIsFunded(!!projectData.fundingPartner);
        setFundingPartnerName(projectData.fundingPartner?.name || '');
        setFundingPartnerLogoUrl(projectData.fundingPartner?.logoUrl || '');
        setKpis(projectData.kpis.length > 0 ? projectData.kpis : [{ id: 'kpi-1', name: '', description: '', unit: '', targetValue: '', baselineValue: '', targetDate: '' }]);
        setSelectedTemplateId(projectData.templateId || '');
        setSdgIds(projectData.sdgIds || []);
        setMouId(projectData.mouId);
        setMouDeliverableIds(projectData.mouDeliverableIds || []);
        setOwnerId(projectData.ownerId || user?.id);
        setTeamMemberIds(projectData.teamMemberIds || []);
      } else {
        resetForm();
      }
    }
  }, [projectData, isOpen, user]);

   useEffect(() => {
    if (selectedTemplateId) {
        const template = projectTemplates.find(t => t.id === selectedTemplateId);
        if (template) {
            setName(template.name);
            setDescription(template.description);
            setSdgIds(template.sdgIds || []);
            setCategories(template.category ? [template.category] : []);
            // NEW LOGIC
            setMethodology(template.suggestedMethodology || '');

            if (template.defaultKPIs) {
              setKpis(template.defaultKPIs.map(kpi => ({
                id: `kpi-temp-${Date.now()}-${Math.random()}`,
                name: kpi.name || '',
                description: kpi.description || '',
                unit: kpi.unit || '',
                targetValue: kpi.targetValue || '',
                targetDate: kpi.targetDate || '',
                baselineValue: kpi.baselineValue || '',
                sdgId: kpi.sdgId
              })));
            } else {
              setKpis(projectData?.kpis || [{ id: 'kpi-1', name: '', description: '', unit: '', targetValue: '', baselineValue: '', targetDate: '' }]);
            }
            
            if (template.defaultTasks) {
                setDefaultTasks(template.defaultTasks.map(task => ({
                    id: `task-temp-${Date.now()}-${Math.random()}`,
                    title: task.title,
                    description: task.description || '',
                    category: task.category,
                    status: 'To Do',
                    priority: 'Medium',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    subtasks: [], dependencyIds: [], evidenceIds: [], comments: []
                })));
            } else {
                setDefaultTasks([]);
            }

            if (template.defaultMilestones) {
                setDefaultMilestones(template.defaultMilestones.map(milestone => ({
                    id: `ms-temp-${Date.now()}-${Math.random()}`,
                    title: milestone.title,
                    description: milestone.description || '',
                    status: 'Upcoming',
                    dueDate: '', // No default due date
                    linkedTaskIds: []
                })));
            } else {
                setDefaultMilestones([]);
            }
        }
    }
  }, [selectedTemplateId, projectTemplates, projectData]);


  const handleKpiChange = (index: number, updatedKpi: KPI) => {
    const newKpis = [...kpis];
    newKpis[index] = updatedKpi;
    setKpis(newKpis);
  };

  const addKpiField = () => {
    setKpis([...kpis, { id: `kpi-${Date.now()}`, name: '', description: '', unit: '', targetValue: '', baselineValue: '', targetDate: '' }]);
  };

  const removeKpiField = (id: string) => {
    if (kpis.length > 1) {
      setKpis(kpis.filter(kpi => kpi.id !== id));
    }
  };
  
  const handleGenerateDescription = async () => {
      const { theme, location, beneficiaries, activities } = aiForm;
      if (!theme || !location || !beneficiaries) {
          showToast("Theme, Location, and Beneficiaries are required for AI generation.", "error");
          return;
      }
      setIsGeneratingDesc(true);
      try {
          const generatedDesc = await generateDetailedProjectDescription({ ...aiForm });
          setDescription(generatedDesc);
      } catch (error) {
          showToast(error instanceof Error ? error.message : "Failed to generate description.", "error");
      } finally {
          setIsGeneratingDesc(false);
      }
  };

  const addCustomField = () => {
    setCustomFields([...customFields, { id: `field-${Date.now()}`, label: '', value: '' }]);
  };

  const removeCustomField = (index: number) => {
      const newFields = [...customFields];
      newFields.splice(index, 1);
      setCustomFields(newFields);
  };

  const handleCustomFieldChange = (index: number, field: 'label' | 'value', value: string) => {
      const newFields = [...customFields];
      newFields[index] = { ...newFields[index], [field]: value };
      setCustomFields(newFields);
  };


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !startDate || !endDate) {
        showToast("Project Name, Start Date, and End Date are required.", "error");
        return;
    }
    
    const finalCustomFields = customFields.filter(f => f.label.trim() !== '' && f.value.trim() !== '');

    const dataToSave = {
        name,
        description,
        categories,
        geography,
        methodology,
        demographics: { beneficiaryCount, customFields: finalCustomFields },
        location,
        startDate,
        endDate,
        budget: {
            amount: budgetAmount ? parseFloat(budgetAmount) : undefined,
            currency: budgetAmount ? budgetCurrency : undefined,
        },
        fundingPartner: isFunded && fundingPartnerName.trim() ? { name: fundingPartnerName.trim(), logoUrl: fundingPartnerLogoUrl.trim() } : undefined,
        kpis: kpis.filter(kpi => kpi.name.trim() !== ''),
        sdgIds,
        mouId,
        mouDeliverableIds,
        ownerId,
        teamMemberIds,
        templateId: selectedTemplateId,
        // Include template-derived fields for new projects
        tasks: defaultTasks,
        milestones: defaultMilestones,
    };

    if (projectData && projectData.id) {
        const { tasks, milestones, ...restOfData } = dataToSave;
        onSave({ ...projectData, ...restOfData });
    } else {
        // FIX: Strip temporary client-side 'id' from subdocuments before creation.
        // This prevents the backend Mongoose schema from throwing a BSONError when casting the temporary string ID to an ObjectId.
        const kpisForCreation = dataToSave.kpis.map(({ id, ...rest }) => rest);
        const tasksForCreation = dataToSave.tasks.map(({ id, ...rest }) => rest);
        const milestonesForCreation = dataToSave.milestones.map(({ id, ...rest }) => rest);

        const newProjectData: Omit<Project, 'id' | 'status'> = {
            ...dataToSave,
            // FIX: Cast arrays to satisfy TypeScript. The 'id' property is intentionally
            // stripped for new subdocuments, and the backend will generate a new one.
            kpis: kpisForCreation as KPI[],
            tasks: tasksForCreation as Task[],
            milestones: milestonesForCreation as Milestone[],
            // These will be initialized by the parent component, but we need to satisfy the type
            expenses: [], risks: [], evidence: [], testimonials: [], recommendations: [], updates: [], activities: []
        };
        onSave(newProjectData);
    }
  };

  if (!isOpen) return null;
  
  const userItems = allUsers.map(u => ({ id: u.id, name: u.fullName }));

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl max-h-[95vh] flex flex-col">
        <div className="flex justify-between items-center p-4 sm:p-6 border-b border-slate-200 sticky top-0 bg-slate-50 z-10 rounded-t-lg">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800">{projectData ? 'Edit Project' : 'Create New Project'}</h2>
          <button onClick={onClose} className="p-1 rounded-md hover:bg-slate-200 transition-colors">
            <CloseIcon className="w-6 h-6 text-gray-600" />
          </button>
        </div>
        
        <form id="project-form" onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-grow">
        
            {/* Template Selector */}
            {!projectData && (
                <div className="p-4 bg-sky-50 border border-sky-200 rounded-lg">
                    <label htmlFor="projectTemplate" className="block text-sm font-medium text-gray-700 mb-1">
                        Start with a Template (Optional)
                    </label>
                    <select
                        id="projectTemplate"
                        value={selectedTemplateId}
                        onChange={e => setSelectedTemplateId(e.target.value)}
                        className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 sm:text-sm bg-white"
                    >
                        <option value="">-- Start from Scratch --</option>
                        {projectTemplates.map(template => (
                            <option key={template.id} value={template.id}>{template.name}</option>
                        ))}
                    </select>
                </div>
            )}
            
            {/* Basic Info */}
            <div>
              <label htmlFor="projectName" className="block text-sm font-medium text-gray-700 mb-1">
                Project Name <span className="text-red-500">*</span>
              </label>
              <input
                id="projectName"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
              />
            </div>

            <div>
              <label htmlFor="projectCategories" className="block text-sm font-medium text-gray-700 mb-1">
                Project Categories
              </label>
              <CategorySelector
                predefinedCategories={PREDEFINED_CATEGORIES}
                selectedCategories={categories}
                onSelectionChange={setCategories}
              />
            </div>
            
             {/* AI Description Generator */}
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg space-y-3">
                <h3 className="font-semibold text-yellow-800 flex items-center gap-2"><LightBulbIcon className="w-5 h-5"/>AI-Powered Description Generator</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <input value={aiForm.theme} onChange={e => setAiForm(f => ({...f, theme: e.target.value}))} placeholder="Project Theme*" className="p-2 border rounded-md text-sm" />
                    <input value={aiForm.location} onChange={e => setAiForm(f => ({...f, location: e.target.value}))} placeholder="Target Location*" className="p-2 border rounded-md text-sm" />
                    <input value={aiForm.beneficiaries} onChange={e => setAiForm(f => ({...f, beneficiaries: e.target.value}))} placeholder="Beneficiaries*" className="p-2 border rounded-md text-sm" />
                    <input value={aiForm.activities} onChange={e => setAiForm(f => ({...f, activities: e.target.value}))} placeholder="Key Activities" className="p-2 border rounded-md text-sm" />
                </div>
                <div className="text-right">
                    <Button type="button" size="sm" variant="secondary" onClick={handleGenerateDescription} disabled={isGeneratingDesc}>
                        {isGeneratingDesc ? <LoadingSpinner size="sm" /> : "Generate Description"}
                    </Button>
                </div>
            </div>

            <div>
              <label htmlFor="projectDescription" className="block text-sm font-medium text-gray-700 mb-1">
                Project Goal / Description
              </label>
              <textarea
                id="projectDescription"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div>
                  <label htmlFor="geography" className="block text-sm font-medium text-gray-700 mb-1">Geography</label>
                  <input id="geography" type="text" value={geography} onChange={e => setGeography(e.target.value)} className="mt-1 block w-full px-3 py-2.5 border rounded-md"/>
                </div>
                 <div>
                  <label htmlFor="methodology" className="block text-sm font-medium text-gray-700 mb-1">Methodology</label>
                  <input id="methodology" type="text" value={methodology} onChange={e => setMethodology(e.target.value)} className="mt-1 block w-full px-3 py-2.5 border rounded-md"/>
                </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-3 border-t border-slate-200 pt-4">Demographics</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                      <label htmlFor="beneficiaryCount" className="block text-sm font-medium text-gray-700 mb-1">Total Beneficiaries</label>
                      <input 
                          id="beneficiaryCount" 
                          type="number" 
                          value={beneficiaryCount} 
                          onChange={e => setBeneficiaryCount(Number(e.target.value))} 
                          min="0" 
                          className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-md"
                      />
                  </div>
              </div>
              <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Custom Demographic Fields</label>
                  <div className="space-y-3">
                      {customFields.map((field, index) => (
                          <div key={field.id} className="flex items-center gap-2">
                              <input 
                                  type="text" 
                                  placeholder="Label (e.g., Age Group)" 
                                  value={field.label}
                                  onChange={(e) => handleCustomFieldChange(index, 'label', e.target.value)}
                                  className="flex-grow p-2 border border-gray-300 rounded-md text-sm"
                              />
                              <input 
                                  type="text" 
                                  placeholder="Value (e.g., 18-25)" 
                                  value={field.value}
                                  onChange={(e) => handleCustomFieldChange(index, 'value', e.target.value)}
                                  className="flex-grow p-2 border border-gray-300 rounded-md text-sm"
                              />
                              <Button type="button" variant="ghost" onClick={() => removeCustomField(index)} className="text-red-500 hover:bg-red-100">
                                  <TrashIcon className="w-5 h-5"/>
                              </Button>
                          </div>
                      ))}
                  </div>
                  <Button 
                      type="button" 
                      variant="outline" 
                      size="sm" 
                      onClick={addCustomField} 
                      leftIcon={<PlusIcon className="w-4 h-4" />}
                      className="mt-3 text-sm"
                  >
                      Add Field
                  </Button>
              </div>
            </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">
                        Start Date <span className="text-red-500">*</span>
                    </label>
                    <input id="startDate" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required className="mt-1 block w-full px-3 py-2.5 border rounded-md"/>
                </div>
                 <div>
                    <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-1">
                        End Date <span className="text-red-500">*</span>
                    </label>
                    <input id="endDate" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} min={startDate} required className="mt-1 block w-full px-3 py-2.5 border rounded-md"/>
                </div>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="budgetAmount" className="block text-sm font-medium text-gray-700 mb-1">Budget Amount (Optional)</label>
                    <input id="budgetAmount" type="number" value={budgetAmount} onChange={e => setBudgetAmount(e.target.value)} min="0" step="any" className="mt-1 block w-full px-3 py-2.5 border rounded-md"/>
                </div>
                 <div>
                    <label htmlFor="budgetCurrency" className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
                    <select id="budgetCurrency" value={budgetCurrency} onChange={e => setBudgetCurrency(e.target.value)} className="mt-1 block w-full px-3 py-2.5 border rounded-md bg-white">
                        <option value="INR">Indian Rupee (INR)</option>
                        <option value="USD">US Dollar (USD)</option>
                        <option value="EUR">Euro (EUR)</option>
                    </select>
                </div>
            </div>
            
             <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sustainable Development Goals (SDGs)</label>
                <SdgSelector selectedIds={sdgIds} onSelectionChange={setSdgIds} />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Team</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                        <label htmlFor="ownerId" className="block text-xs font-medium text-gray-600 mb-1">Project Owner</label>
                        <select id="ownerId" value={ownerId || ''} onChange={e => setOwnerId(e.target.value || undefined)} className="mt-1 block w-full px-3 py-2.5 border rounded-md bg-white">
                            <option value="">-- Unassigned --</option>
                            {userItems.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                        </select>
                    </div>
                     <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Team Members</label>
                        <MultiSelectCheckboxList items={userItems} selectedIds={teamMemberIds} onSelectionChange={setTeamMemberIds} placeholder="Select team members..."/>
                    </div>
                </div>
            </div>

             {mous.length > 0 && (
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">MOU Alignment</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div>
                            <label htmlFor="mouId" className="block text-xs font-medium text-gray-600 mb-1">Link to MOU (Optional)</label>
                            <select id="mouId" value={mouId || ''} onChange={e => {setMouId(e.target.value || undefined); setMouDeliverableIds([]);}} className="mt-1 block w-full px-3 py-2.5 border rounded-md bg-white">
                                <option value="">-- No MOU --</option>
                                {mous.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
                            </select>
                        </div>
                        {mouId && (
                             <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Link to Deliverables</label>
                                 <MultiSelectCheckboxList
                                    items={mous.find(m => m.id === mouId)?.deliverables.map(d => ({id: d.id, name: d.title})) || []}
                                    selectedIds={mouDeliverableIds}
                                    onSelectionChange={setMouDeliverableIds}
                                    placeholder="Select deliverables..."
                                />
                            </div>
                        )}
                    </div>
                </div>
             )}

            <div>
                <h3 className="text-lg font-semibold text-gray-700 mb-3 border-t border-slate-200 pt-4">Funding Partner</h3>
                <div className="flex items-center space-x-2 bg-slate-50 p-3 rounded-md">
                    <input
                        type="checkbox"
                        id="isFunded"
                        checked={isFunded}
                        onChange={e => setIsFunded(e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300 text-sky-600 focus:ring-sky-500"
                    />
                    <label htmlFor="isFunded" className="text-sm font-medium text-gray-700">
                        This project is funded by an external partner
                    </label>
                </div>
                {isFunded && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pl-2">
                        <div>
                            <label htmlFor="fundingPartnerName" className="block text-sm font-medium text-gray-700 mb-1">Partner Name <span className="text-red-500">*</span></label>
                            <input id="fundingPartnerName" type="text" value={fundingPartnerName} onChange={e => setFundingPartnerName(e.target.value)} required={isFunded} className="mt-1 block w-full px-3 py-2.5 border rounded-md"/>
                        </div>
                        <div>
                            <label htmlFor="fundingPartnerLogoUrl" className="block text-sm font-medium text-gray-700 mb-1">Partner Logo URL (Optional)</label>
                            <input id="fundingPartnerLogoUrl" type="url" value={fundingPartnerLogoUrl} onChange={e => setFundingPartnerLogoUrl(e.target.value)} className="mt-1 block w-full px-3 py-2.5 border rounded-md"/>
                        </div>
                    </div>
                )}
            </div>
            
             {/* KPIs */}
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-3 border-t border-slate-200 pt-4">Key Performance Indicators (KPIs)</h3>
              <div className="space-y-3">
                {kpis.map((kpi, index) => (
                  <KpiInputGroup
                    key={kpi.id}
                    kpi={kpi}
                    index={index}
                    onChange={(updatedKpi) => handleKpiChange(index, updatedKpi)}
                    onRemove={() => removeKpiField(kpi.id)}
                    availableSdgIds={sdgIds}
                  />
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addKpiField}
                leftIcon={<PlusIcon className="w-4 h-4" />}
                className="mt-3 text-sm"
              >
                Add another KPI
              </Button>
            </div>
            
        </form>
        
        <div className="p-4 sm:p-6 border-t border-slate-200 flex justify-end space-x-3 sticky bottom-0 bg-slate-50 z-10 rounded-b-lg">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="secondary" form="project-form"> 
            {projectData ? 'Save Changes' : 'Create Project'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProjectFormModal;
