import { User, UserRole } from '../contexts/AuthContext';
import { Project } from '../components/app/ProjectFormModal';
import { getRoleDefinitions } from './roleService';
import { PERMISSIONS, Permission } from './permissions';

// Re-export to keep other imports the same
export { PERMISSIONS };
    export type { Permission };
export const checkPermission = (user: User | null, permission: Permission, data?: any): boolean => {
    if (!user) return false;
    if (user.role === 'super_admin') return true; 

    // Hard-coded security check: if the permission is a platform-level one, and the user is not a super_admin, deny immediately.
    const superAdminOnlyPermissions: Permission[] = [
        PERMISSIONS.VIEW_SUPER_ADMIN_DASHBOARD,
        PERMISSIONS.PLATFORM_MANAGE_ORGANIZATIONS,
        PERMISSIONS.PLATFORM_MANAGE_SETTINGS
    ];
    if (superAdminOnlyPermissions.includes(permission)) {
        return false; // Only super_admin can pass, and that case is handled above.
    }

    const roleDefinitions = getRoleDefinitions();
    const userRolePermissions = roleDefinitions[user.role]?.permissions || [];
    
    // Ownership checks for non-admins
    if (user.role !== 'ngo_admin' && permission.startsWith('project:')) {
        const project = data as Project;
        if (project) {
            const isOwner = project.ownerId === user.id;
            const isMember = (project.teamMemberIds || []).includes(user.id);
            
            if (!isOwner && !isMember) {
                // If the user isn't on the project team at all, deny access to project-specific actions.
                return false;
            }

            if (user.role === 'project_manager' && !isOwner) {
                // A PM who is a team member but NOT the owner has more limited rights
                const pmAsMemberPermissions: Permission[] = [
                    PERMISSIONS.PROJECT_MANAGE_TASKS,
                    PERMISSIONS.PROJECT_MANAGE_ACTIVITIES,
                    PERMISSIONS.PROJECT_POST_UPDATES,
                    PERMISSIONS.PROJECT_VIEW_IMPACT_DASHBOARD,
                ];
                 if (!pmAsMemberPermissions.includes(permission)) {
                    return false;
                 }
            }
        }
    }

    return userRolePermissions.includes(permission);
};