
import React, { useState, useEffect } from 'react';
import { useAuth, User } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import Button from '../../components/Button';
import BuildingOfficeIcon from '../../components/icons/BuildingOfficeIcon';
import Avatar from '../../components/app/Avatar';

const OrganizationSettingsPage: React.FC = () => {
    const { user, updateCurrentUser } = useAuth();
    const { showToast } = useToast();
    const [orgName, setOrgName] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    useEffect(() => {
        if (user) {
            setOrgName(user.organizationName);
        }
    }, [user]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        // In a real app, this would be a dedicated API call to an organization endpoint.
        // For now, we simulate by showing a toast.
        setTimeout(() => {
            showToast('Organization settings saved (mock action)!', 'success');
            setIsLoading(false);
        }, 1000);
    };

    if (!user) return null;

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Organization Settings</h1>

            <div className="bg-white rounded-lg shadow-md border border-slate-200 max-w-2xl">
                <form onSubmit={handleSave}>
                     <div className="p-6 space-y-6">
                        <div className="flex items-center space-x-4">
                             <div className="bg-slate-100 p-3 rounded-full">
                                <BuildingOfficeIcon className="w-8 h-8 text-gray-500" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">{user.organizationName}</h2>
                                <p className="text-sm text-gray-500">Manage your organization's profile and settings.</p>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="orgName" className="block text-sm font-medium text-gray-700">Organization Name</label>
                            <input 
                                type="text" 
                                id="orgName" 
                                value={orgName} 
                                onChange={(e) => setOrgName(e.target.value)}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                            />
                        </div>
                        <div>
                             <label className="block text-sm font-medium text-gray-700">Default Currency</label>
                             <select className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md bg-white">
                                <option>Indian Rupee (INR)</option>
                                <option>US Dollar (USD)</option>
                            </select>
                        </div>
                    </div>
                     <div className="px-6 py-4 bg-gray-50 text-right rounded-b-lg">
                        <Button type="submit" variant="secondary" disabled={isLoading}>
                           {isLoading ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default OrganizationSettingsPage;
