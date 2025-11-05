import { PERMISSIONS, Permission } from './permissions';
import type { UserRole } from '../contexts/AuthContext';
import { apiClient } from '../utils/apiClient';

export type RoleDefinition = {
    name: string;
    description: string;
    permissions: Permission[];
};

// This now acts as a local cache or default fallback.
export const INITIAL_ROLE_DEFINITIONS: Record<Exclude<UserRole, 'super_admin'>, RoleDefinition> = {
  ngo_admin: {
    name: 'Organization Admin',
    description: 'Full control over the organization, including projects, users, and settings.',
    permissions: [
        PERMISSIONS.VIEW_ORGANIZATION_DASHBOARD, 
        PERMISSIONS.VIEW_PROJECTS_LIST, 
        PERMISSIONS.VIEW_TEAM_HUB,
        PERMISSIONS.VIEW_CALENDAR, 
        PERMISSIONS.VIEW_REPORTS, 
        PERMISSIONS.VIEW_MOU_TRACKER,
        PERMISSIONS.VIEW_LOGFRAMES, 
        PERMISSIONS.VIEW_GRANT_PROPOSAL_AI, 
        PERMISSIONS.VIEW_FINANCIALS,
        PERMISSIONS.VIEW_USER_MANAGEMENT, 
        PERMISSIONS.VIEW_ROLE_MANAGEMENT, 
        PERMISSIONS.VIEW_ORGANIZATION_SETTINGS,
        PERMISSIONS.VIEW_TEMPLATES, 
        PERMISSIONS.PROJECT_CREATE, 
        PERMISSIONS.PROJECT_VIEW_ALL,
        PERMISSIONS.PROJECT_EDIT_DETAILS, 
        PERMISSIONS.PROJECT_MANAGE_TEAM, 
        PERMISSIONS.PROJECT_MANAGE_TASKS,
        PERMISSIONS.PROJECT_MANAGE_ACTIVITIES, 
        PERMISSIONS.PROJECT_MANAGE_BUDGET, 
        PERMISSIONS.PROJECT_MANAGE_KPIS,
        PERMISSIONS.PROJECT_POST_UPDATES, 
        PERMISSIONS.PROJECT_VIEW_IMPACT_DASHBOARD, 
        PERMISSIONS.PROJECT_DELETE,
        PERMISSIONS.USER_INVITE, 
        PERMISSIONS.USER_EDIT_ROLE, 
        PERMISSIONS.USER_DELETE,
        PERMISSIONS.VIEW_AUDIT_LOG, 
        PERMISSIONS.ROLE_EDIT_PERMISSIONS,
        PERMISSIONS.VIEW_BILLING_AND_SUBSCRIPTION,
    ]
  },
  project_manager: {
    name: 'Project Manager',
    description: 'Can manage assigned projects, including tasks, team, and budget.',
    permissions: [
        PERMISSIONS.VIEW_PROJECTS_LIST, 
        PERMISSIONS.VIEW_TEAM_HUB, 
        PERMISSIONS.VIEW_CALENDAR,
        PERMISSIONS.VIEW_REPORTS, 
        PERMISSIONS.VIEW_MOU_TRACKER, 
        PERMISSIONS.VIEW_LOGFRAMES,
        PERMISSIONS.VIEW_GRANT_PROPOSAL_AI, 
        PERMISSIONS.PROJECT_CREATE, 
        PERMISSIONS.PROJECT_EDIT_DETAILS,
        PERMISSIONS.PROJECT_MANAGE_TEAM, 
        PERMISSIONS.PROJECT_MANAGE_TASKS,
        PERMISSIONS.PROJECT_MANAGE_ACTIVITIES, 
        PERMISSIONS.PROJECT_MANAGE_BUDGET, 
        PERMISSIONS.PROJECT_MANAGE_KPIS,
        PERMISSIONS.PROJECT_POST_UPDATES, 
        PERMISSIONS.PROJECT_VIEW_IMPACT_DASHBOARD, 
        PERMISSIONS.PROJECT_DELETE,
    ]
  },
  team_member: {
    name: 'Team Member',
    description: 'Can collaborate on assigned projects, update tasks, and log activities.',
    permissions: [
        PERMISSIONS.VIEW_PROJECTS_LIST, 
        PERMISSIONS.VIEW_TEAM_HUB, 
        PERMISSIONS.VIEW_CALENDAR,
        PERMISSIONS.PROJECT_MANAGE_TASKS, 
        PERMISSIONS.PROJECT_MANAGE_ACTIVITIES, 
        PERMISSIONS.PROJECT_POST_UPDATES,
        PERMISSIONS.PROJECT_VIEW_IMPACT_DASHBOARD,
    ]
  },
};

// This function now fetches role definitions from localStorage or returns defaults.
// It is SYNCHRONOUS to fix a bug where it was being called without `await` in permission checks.
export const getRoleDefinitions = (): Record<Exclude<UserRole, 'super_admin'>, RoleDefinition> => {
    try {
        const savedRoles = localStorage.getItem('opaims-role-definitions');
        if (savedRoles) {
            const parsed = JSON.parse(savedRoles);
            // Basic validation to ensure it's not malformed
            if (parsed.ngo_admin && parsed.project_manager) {
                 return parsed;
            }
        }
    } catch (e) {
        console.error("Failed to parse roles from localStorage, using defaults.", e);
    }
    // Fallback to initial definitions
    return INITIAL_ROLE_DEFINITIONS;
};

// This function now saves role definitions to localStorage to mock the backend.
export const saveRoleDefinitions = async (definitions: Record<Exclude<UserRole, 'super_admin'>, RoleDefinition>): Promise<void> => {
    // Mock implementation saving to localStorage as the backend route is not ready.
    return new Promise((resolve) => {
        localStorage.setItem('opaims-role-definitions', JSON.stringify(definitions));
        resolve();
    });
};
