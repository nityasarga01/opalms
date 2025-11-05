
export const PERMISSIONS = {
    // Page Views
    VIEW_ORGANIZATION_DASHBOARD: 'page:view:organization_dashboard',
    VIEW_PROJECTS_LIST: 'page:view:projects_list',
    VIEW_TEAM_HUB: 'page:view:team_hub',
    VIEW_CALENDAR: 'page:view:calendar',
    VIEW_REPORTS: 'page:view:reports',
    VIEW_MOU_TRACKER: 'page:view:mou_tracker',
    VIEW_LOGFRAMES: 'page:view:logframes',
    VIEW_GRANT_PROPOSAL_AI: 'page:view:grant_proposal_ai',
    VIEW_FINANCIALS: 'page:view:financials',
    VIEW_USER_MANAGEMENT: 'page:view:user_management',
    VIEW_ROLE_MANAGEMENT: 'page:view:role_management',
    VIEW_ORGANIZATION_SETTINGS: 'page:view:organization_settings',
    VIEW_SUPER_ADMIN_DASHBOARD: 'page:view:super_admin_dashboard',
    VIEW_TEMPLATES: 'page:view:templates',
    VIEW_AUDIT_LOG: 'page:view:audit_log',
    VIEW_BILLING_AND_SUBSCRIPTION: 'page:view:billing_and_subscription',

    // Project Actions
    PROJECT_CREATE: 'project:create',
    PROJECT_VIEW_ALL: 'project:view:all',
    PROJECT_EDIT_DETAILS: 'project:edit:details',
    PROJECT_MANAGE_TEAM: 'project:manage:team',
    PROJECT_MANAGE_TASKS: 'project:manage:tasks',
    PROJECT_MANAGE_ACTIVITIES: 'project:log:activity',
    PROJECT_MANAGE_BUDGET: 'project:manage:budget',
    PROJECT_MANAGE_KPIS: 'project:manage:kpis',
    PROJECT_POST_UPDATES: 'project:post:updates',
    PROJECT_VIEW_IMPACT_DASHBOARD: 'project:view:impact_dashboard',
    PROJECT_DELETE: 'project:delete',

    // User Management Actions
    USER_INVITE: 'user:invite',
    USER_EDIT_ROLE: 'user:edit_role',
    USER_DELETE: 'user:delete',

    // Role Management
    ROLE_EDIT_PERMISSIONS: 'role:edit_permissions',
    
    // Platform Management (Super Admin only, but defined for structure)
    PLATFORM_MANAGE_ORGANIZATIONS: 'platform:manage:organizations',
    PLATFORM_MANAGE_SETTINGS: 'platform:manage:settings',

} as const;

export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS];