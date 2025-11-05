import { apiClient } from '../utils/apiClient';
import type { Project, MOU, Activity, ProjectTemplate, KPI, LogFrame } from "../components/app/ProjectFormModal";

// --- Meeting Summary Function ---
interface MeetingSummary {
    title: string;
    discussionPoints: string[];
    decisionsMade: string[];
    actionItems: { item: string; assignee?: string }[];
}

export const generateMeetingSummary = async (transcript: string): Promise<MeetingSummary> => {
    return apiClient('/ai/generate-meeting-summary', {
        method: 'POST',
        body: { transcript },
    });
};

// --- MOU Extraction Function ---
export const extractMOUDetailsFromText = async (mouText: string): Promise<Partial<MOU>> => {
    const data = await apiClient('/ai/extract-mou-details', {
        method: 'POST',
        body: { mouText },
    });
    // Add temporary client-side IDs for new deliverables
    if (data.deliverables && Array.isArray(data.deliverables)) {
        data.deliverables = data.deliverables.map((d: any, i: number) => ({
            ...d,
            id: `del-temp-${Date.now()}-${i}`
        }));
    }
    return data;
};

// --- AI Activity Functions ---
export const generateActivityReport = async (activity: Activity, projectName: string, kpiDetails: {name: string, unit: string, id: string}[], taskName: string | undefined, customPrompt?: string): Promise<string> => {
    const { report } = await apiClient('/ai/generate-activity-report', {
        method: 'POST',
        body: { activity, projectName, kpiDetails, taskName, customPrompt }
    });
    return report;
};

export const generateSocialPostFromProjectActivity = async (activity: Activity, projectName: string, customPrompt?: string): Promise<string> => {
     const { post } = await apiClient('/ai/generate-social-post', {
        method: 'POST',
        body: { activity, projectName, customPrompt }
    });
    return post;
};

// --- Project Description Functions ---
export const generateProjectDescriptionSuggestion = async (projectTitle: string): Promise<string> => {
    const { description } = await apiClient('/ai/suggest-project-description', {
        method: 'POST',
        body: { projectTitle },
    });
    return description;
};

export const generateDetailedProjectDescription = async (details: { theme: string; location: string; beneficiaries: string; activities: string }): Promise<string> => {
    const { description } = await apiClient('/ai/generate-detailed-description', {
        method: 'POST',
        body: { details },
    });
    return description;
};

// --- KPI Functions ---
export const suggestKPIs = async (projectGoal: string): Promise<string[]> => {
    const { kpis } = await apiClient('/ai/suggest-kpis', {
        method: 'POST',
        body: { projectGoal },
    });
    return kpis;
};

export const suggestKPIDescriptions = async (kpiName: string): Promise<string> => {
    const { description } = await apiClient('/ai/suggest-kpi-description', {
        method: 'POST',
        body: { kpiName },
    });
    return description;
};

// --- Report Generation Functions ---
export const generateImpactAnalysisReport = async (project: Project, mouTitle?: string): Promise<string> => {
    const { report } = await apiClient('/ai/generate-impact-report', {
        method: 'POST',
        body: { project, mouTitle },
    });
    return report;
};

export const getAIProjectHealthAnalysis = async (project: Project): Promise<string> => {
    const { analysis } = await apiClient('/ai/analyze-project-health', {
        method: 'POST',
        body: { project },
    });
    return analysis;
};

type ReportType = 'periodic_progress' | 'annual_csr' | 'impact';

export const generateProjectReport = async (
    projects: Project[],
    reportType: ReportType,
    dateRangeStr: { start: string; end:string },
    userPrompt?: string
): Promise<string> => {
    const { report } = await apiClient('/ai/generate-project-report', {
        method: 'POST',
        body: { projects, reportType, dateRangeStr, userPrompt },
    });
    return report;
};

export const generateFinancialReport = async (
    projects: Project[],
    dateRangeStr: { start: string; end: string },
    userPrompt?: string
): Promise<string> => {
     const { report } = await apiClient('/ai/generate-financial-report', {
        method: 'POST',
        body: { projects, dateRangeStr, userPrompt },
    });
    return report;
};

export const generateReportFromDocument = async (
    documentText: string,
    userPrompt: string
): Promise<string> => {
    const { report } = await apiClient('/ai/generate-report-from-document', {
        method: 'POST',
        body: { documentText, userPrompt },
    });
    return report;
};


// --- Other AI Functions ---
export const suggestSubtasksForTask = async (taskTitle: string): Promise<string[]> => {
    const { subtasks } = await apiClient('/ai/suggest-subtasks', {
        method: 'POST',
        body: { taskTitle },
    });
    return subtasks;
};

export const generateGrantProposalSection = async (
    sectionTitle: string,
    projectSnapshot: any,
    funderInfo: any,
    userPrompt: string
): Promise<string> => {
    const { sectionContent } = await apiClient('/ai/generate-grant-section', {
        method: 'POST',
        body: { sectionTitle, projectSnapshot, funderInfo, userPrompt },
    });
    return sectionContent;
};

export const generateTemplateFromGoal = async (goal: string): Promise<Partial<ProjectTemplate>> => {
     const { template } = await apiClient('/ai/generate-template-from-goal', {
        method: 'POST',
        body: { goal },
    });
    return template;
};

export const suggestLogFrameIndicators = async (objective: string): Promise<string[]> => {
    const { indicators } = await apiClient('/ai/suggest-logframe-indicators', {
        method: 'POST',
        body: { objective },
    });
    return indicators;
};

export const suggestLogFrameAssumptions = async (objective: string): Promise<string[]> => {
    const { assumptions } = await apiClient('/ai/suggest-logframe-assumptions', {
        method: 'POST',
        body: { objective },
    });
    return assumptions;
};

export const analyzeLogFrame = async (logframe: LogFrame, projectName: string): Promise<string> => {
    const { analysis } = await apiClient('/ai/analyze-logframe', {
        method: 'POST',
        body: { logframe, projectName },
    });
    return analysis;
};
