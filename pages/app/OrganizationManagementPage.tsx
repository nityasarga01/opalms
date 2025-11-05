import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { User, useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import Button from '../../components/Button';
import Avatar from '../../components/app/Avatar';
import LoadingSpinner from '../../components/app/LoadingSpinner';
import { apiClient } from '../../utils/apiClient';

interface Organization {
    id: string;
    name: string;
    status: 'pending' | 'approved' | 'suspended';
    userCount: number;
    adminEmail: string;
}

const OrganizationManagementPage: React.FC = () => {
    const { showToast } = useToast();
    const [organizations, setOrganizations] = useState<Organization[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const { data } = await apiClient('/admin/organizations');
            setOrganizations(data);
        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Failed to load organizations.', 'error');
        } finally {
            setIsLoading(false);
        }
    }, [showToast]);

    useEffect(() => { loadData(); }, [loadData]);

    const handleStatusChange = async (orgName: string, status: 'approved' | 'suspended') => {
        const originalOrgs = [...organizations];
        // Optimistic update
        const updatedOrgs = organizations.map(org => org.name === orgName ? { ...org, status } : org);
        setOrganizations(updatedOrgs);
        
        try {
            await apiClient(`/admin/organizations/${orgName}/status`, {
                method: 'PUT',
                body: { status }
            });
            showToast(`Organization "${orgName}" has been ${status}.`, 'success');
        } catch (error) {
            // Rollback on failure
            setOrganizations(originalOrgs);
            showToast(error instanceof Error ? error.message : 'Failed to update status.', 'error');
        }
    };

    if (isLoading) return <LoadingSpinner text="Loading organizations..." />;

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Organization Management</h1>
            <div className="bg-white p-4 rounded-lg shadow-sm border">
                 <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                             <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Organization</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Admin</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Users</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                           {organizations.map(org => (
                               <tr key={org.name}>
                                   <td className="px-6 py-4 whitespace-nowrap"><div className="flex items-center"><Avatar name={org.name} className="w-10 h-10 mr-4"/><span className="font-medium">{org.name}</span></div></td>
                                   <td className="px-6 py-4 text-sm text-gray-500">{org.adminEmail}</td>
                                   <td className="px-6 py-4 text-sm text-gray-500">{org.userCount}</td>
                                   <td className="px-6 py-4"><span className={`capitalize px-2 py-0.5 text-xs font-semibold rounded-full ${org.status === 'approved' ? 'bg-green-100 text-green-800' : org.status === 'suspended' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>{org.status}</span></td>
                                   <td className="px-6 py-4 text-right space-x-2">
                                       {org.status === 'pending' && <Button size="sm" variant="secondary" onClick={() => handleStatusChange(org.name, 'approved')}>Approve</Button>}
                                       {org.status === 'approved' && <Button size="sm" variant="outline" className="text-red-600 border-red-400" onClick={() => handleStatusChange(org.name, 'suspended')}>Suspend</Button>}
                                       {org.status === 'suspended' && <Button size="sm" variant="outline" className="text-green-600 border-green-400" onClick={() => handleStatusChange(org.name, 'approved')}>Re-approve</Button>}
                                   </td>
                               </tr>
                           ))}
                        </tbody>
                    </table>
                 </div>
            </div>
        </div>
    );
};

export default OrganizationManagementPage;