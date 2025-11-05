import React, { useState, useEffect } from 'react';
import { getRoleDefinitions, saveRoleDefinitions, RoleDefinition } from '../../services/roleService';
import { UserRole, useAuth } from '../../contexts/AuthContext';
import { PERMISSIONS, Permission } from '../../services/permissionService';
import ShieldCheckIcon from '../../components/icons/ShieldCheckIcon';
import CheckIcon from '../../components/icons/CheckIcon';
import Button from '../../components/Button';
import EditIcon from '../../components/icons/EditIcon';
import EditRoleModal from '../../components/app/EditRoleModal';
import { useToast } from '../../contexts/ToastContext';
import { logEvent } from '../../services/auditLogService';
import LoadingSpinner from '../../components/app/LoadingSpinner';

const RoleManagementPage: React.FC = () => {
    const { can, user: currentUser } = useAuth();
    const { showToast } = useToast();
    const [roles, setRoles] = useState<Record<Exclude<UserRole, 'super_admin'>, RoleDefinition> | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRole, setEditingRole] = useState<{ key: Exclude<UserRole, 'super_admin'>, definition: RoleDefinition } | null>(null);

    useEffect(() => {
        setIsLoading(true);
        const roleDefs = getRoleDefinitions();
        setRoles(roleDefs);
        setIsLoading(false);
    }, []);

    const handleEditRole = (roleKey: Exclude<UserRole, 'super_admin'>) => {
        if (!roles) return;
        setEditingRole({ key: roleKey, definition: roles[roleKey] });
        setIsModalOpen(true);
    };

    const handleSaveChanges = async (roleKey: Exclude<UserRole, 'super_admin'>, permissions: Permission[]) => {
        if (!currentUser || !roles) return;
        const updatedRoles = {
            ...roles,
            [roleKey]: {
                ...roles[roleKey],
                permissions: permissions,
            }
        };
        try {
            await saveRoleDefinitions(updatedRoles);
            setRoles(updatedRoles);
            logEvent(currentUser, 'ROLE_PERMISSIONS_UPDATED', `Updated permissions for role: ${roles[roleKey].name}.`);
            showToast(`Permissions for ${roles[roleKey].name} updated successfully.`, 'success');
        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Failed to save roles.', 'error');
        } finally {
            setIsModalOpen(false);
            setEditingRole(null);
        }
    };

    if (isLoading || !roles) {
        return <LoadingSpinner text="Loading roles and permissions..." />;
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-gray-800">Roles & Permissions</h1>
                <p className="text-gray-600 mt-1">
                    Review and manage the capabilities of each user role within your organization.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
                {Object.entries(roles).map(([key, role]) => (
                    <div key={key} className="bg-white rounded-lg shadow-md border border-slate-200 flex flex-col h-full">
                        <div className="p-5 border-b border-slate-200 flex justify-between items-start">
                            <div>
                                <h2 className="text-xl font-bold text-sky-700">{role.name}</h2>
                                <p className="text-sm text-gray-500 mt-1">{role.description}</p>
                            </div>
                            {can(PERMISSIONS.ROLE_EDIT_PERMISSIONS) && key !== 'super_admin' && (
                                <Button variant="ghost" size="sm" onClick={() => handleEditRole(key as any)} className="p-2" aria-label={`Edit ${role.name}`}>
                                    <EditIcon className="w-5 h-5" />
                                </Button>
                            )}
                        </div>
                        <div className="p-5 flex-grow">
                            <h3 className="font-semibold text-gray-600 mb-3">Allowed Actions:</h3>
                            <ul className="space-y-2 max-h-80 overflow-y-auto pr-2">
                                {role.permissions.map(permission => (
                                    <li key={permission} className="flex items-start">
                                        <CheckIcon className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                                        <span className="text-sm text-gray-700">
                                            {permission.replace(/[:_]/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                ))}
            </div>

             <div className="bg-sky-50 text-sky-800 p-4 rounded-lg border border-sky-200 flex items-start space-x-3">
                <ShieldCheckIcon className="w-8 h-8 flex-shrink-0" />
                <div>
                    <h4 className="font-bold">Custom Roles</h4>
                    <p className="text-sm">The ability to create brand new custom roles from scratch is planned for a future update, providing even more granular control over your organization's access policies.</p>
                </div>
            </div>

            {isModalOpen && editingRole && (
                <EditRoleModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSaveChanges}
                    role={editingRole}
                />
            )}
        </div>
    );
};

export default RoleManagementPage;