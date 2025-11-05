
import React, { useState } from 'react';
import Button from '../../components/Button';
import { useToast } from '../../contexts/ToastContext';

const PlatformSettingsPage: React.FC = () => {
    const { showToast } = useToast();
    const [settings, setSettings] = useState({
        platformName: 'OPAIMS 2',
        allowRegistrations: true,
        defaultPlan: 'Starter',
    });
    const [isLoading, setIsLoading] = useState(false);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        // Mock save
        setTimeout(() => {
            setIsLoading(false);
            showToast('Platform settings saved successfully!', 'success');
        }, 1000);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Platform Settings</h1>
            <div className="bg-white rounded-lg shadow-md border max-w-2xl">
                 <form onSubmit={handleSave}>
                     <div className="p-6 space-y-4">
                        <h2 className="text-xl font-bold text-gray-800">General Settings</h2>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Platform Name</label>
                            <input type="text" value={settings.platformName} onChange={e => setSettings({...settings, platformName: e.target.value})} className="mt-1 block w-full p-2 border border-gray-300 rounded-md"/>
                        </div>
                        <div className="flex items-center">
                            <input type="checkbox" id="allowReg" checked={settings.allowRegistrations} onChange={e => setSettings({...settings, allowRegistrations: e.target.checked})} className="h-4 w-4 rounded"/>
                            <label htmlFor="allowReg" className="ml-2 text-sm">Allow new user registrations</label>
                        </div>
                     </div>
                     <div className="px-6 py-4 bg-gray-50 text-right">
                        <Button type="submit" variant="secondary" disabled={isLoading}>
                           {isLoading ? 'Saving...' : 'Save Settings'}
                        </Button>
                    </div>
                 </form>
            </div>
        </div>
    );
};

export default PlatformSettingsPage;
