import { User } from '../contexts/AuthContext';
import { apiClient } from '../utils/apiClient';

export type AuditLogAction =
    'USER_LOGIN' | 'USER_LOGOUT' | 'USER_REGISTERED' | 'USER_INVITED' | 'USER_UPDATED' | 'USER_DELETED' |
    'PROJECT_CREATED' | 'PROJECT_UPDATED' | 'PROJECT_DELETED' |
    'ROLE_PERMISSIONS_UPDATED' | 'ORGANIZATION_STATUS_UPDATED';
    
export interface AuditLogEntry {
    id: string;
    timestamp: string;
    actor: { id: string, email: string, fullName: string, avatarUrl?: string };
    action: AuditLogAction;
    details: string;
    target?: { id: string, type: string, name?: string };
}

export const logEvent = async (
    actor: User, 
    action: AuditLogAction, 
    details: string,
    target?: { id: string, type: string, name?: string }
): Promise<void> => {
    if (!actor) return;
    
    // This is now a fire-and-forget call to the backend.
    // In a real app, you might want more robust error handling or queuing.
    try {
        await apiClient('/admin/auditlog', {
            method: 'POST',
            body: { action, details, target } // Backend gets actor from req.user
        });
    } catch (error) {
        console.error("Failed to log event to backend:", error);
    }
};

export const getLogs = async (): Promise<AuditLogEntry[]> => {
    try {
        const { data } = await apiClient('/admin/auditlog');
        return data;
    } catch (error) {
        console.error("Failed to fetch audit logs:", error);
        return [];
    }
};