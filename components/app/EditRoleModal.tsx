
import React, { useState, useEffect, useMemo } from 'react';
import { UserRole } from '../../contexts/AuthContext';
import { PERMISSIONS, Permission } from '../../services/permissionService';
import { RoleDefinition } from '../../services/roleService';
import Button from '../Button';
import CloseIcon from '../icons/CloseIcon';
import KeyIcon from '../icons/KeyIcon';

interface EditRoleModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (roleKey: Exclude<UserRole, 'super_admin'>, permissions: Permission[]) => void;
    role: { key: Exclude<UserRole, 'super_admin'>, definition: RoleDefinition };
}

const groupPermissions = (permissions: typeof PERMISSIONS) => {
    const grouped: Record<string, {label: string, permissions: {key: string, permission: Permission}[]}> = {
        page_view: { label: 'Page Views', permissions: [] },
        project: { label: 'Project Actions', permissions: [] },
        user: { label: 'User & Role Management', permissions: [] },
        other: { label: 'Other', permissions: [] }
    };

    for (const key in permissions) {
        const permission = permissions[key as keyof typeof PERMISSIONS];
        let category = 'other';
        if (permission.startsWith('page:')) category = 'page_view';
        else if (permission.startsWith('project:')) category = 'project';
        else if (permission.startsWith('user:')) category = 'user';
        else if (permission.startsWith('role:')) category = 'user';

        grouped[category].permissions.push({ key, permission });
    }
    return Object.values(grouped).filter(g => g.permissions.length > 0);
};

const EditRoleModal: React.FC<EditRoleModalProps> = ({ isOpen, onClose, onSave, role }) => {
    const [selectedPermissions, setSelectedPermissions] = useState<Permission[]>([]);

    useEffect(() => {
        if (role) {
            setSelectedPermissions(role.definition.permissions);
        }
    }, [role, isOpen]);

    const handleTogglePermission = (permission: Permission) => {
        setSelectedPermissions(prev => 
            prev.includes(permission) 
                ? prev.filter(p => p !== permission)
                : [...prev, permission]
        );
    };

    const handleSave = () => {
        onSave(role.key, selectedPermissions);
        onClose();
    };

    const permissionGroups = useMemo(() => groupPermissions(PERMISSIONS), []);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center p-4 sm:p-6 border-b border-slate-200">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">Edit Role Permissions</h2>
                        <p className="text-sm text-gray-600">For: {role.definition.name}</p>
                    </div>
                    <button onClick={onClose} className="p-1 rounded-md hover:bg-slate-200 transition-colors">
                        <CloseIcon className="w-6 h-6 text-gray-600" />
                    </button>
                </div>
                <div className="p-6 space-y-4 overflow-y-auto">
                    {permissionGroups.map(group => (
                        <div key={group.label} className="p-4 border rounded-lg">
                            <h3 className="text-md font-semibold text-gray-700 mb-3">{group.label}</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {group.permissions.map(({key, permission}) => (
                                    <label key={key} htmlFor={key} className="flex items-center space-x-3 p-2 rounded-md hover:bg-slate-50 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            id={key}
                                            checked={selectedPermissions.includes(permission)}
                                            onChange={() => handleTogglePermission(permission)}
                                            className="h-4 w-4 rounded border-gray-300 text-sky-600 focus:ring-sky-500"
                                        />
                                        <span className="text-sm text-gray-700">{permission.replace(/[:_]/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
                <div className="p-4 bg-slate-50 flex justify-end space-x-3">
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button variant="secondary" onClick={handleSave}>Save Permissions</Button>
                </div>
            </div>
        </div>
    );
};

export default EditRoleModal;
