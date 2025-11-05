
import React, { useState } from 'react';
import ProfileInfoForm from '../../components/app/ProfileInfoForm';
import SecuritySettingsForm from '../../components/app/SecuritySettingsForm';
import NotificationSettingsForm from '../../components/app/NotificationSettingsForm';
import UserProfileIcon from '../../components/icons/UserProfileIcon';
import LockClosedIcon from '../../components/icons/LockClosedIcon';
import BellIcon from '../../components/icons/BellIcon';
import ActivityLog from '../../components/app/ActivityLog';
import ClipboardDocumentListIcon from '../../components/icons/ClipboardDocumentListIcon';
import AppearanceSettingsForm from '../../components/app/AppearanceSettingsForm';
import PaintBrushIcon from '../../components/icons/PaintBrushIcon';

type SettingsTab = 'profile' | 'security' | 'notifications' | 'activity' | 'appearance';

const TABS = [
  { id: 'profile', label: 'Profile', icon: <UserProfileIcon className="w-5 h-5" /> },
  { id: 'security', label: 'Security', icon: <LockClosedIcon className="w-5 h-5" /> },
  { id: 'notifications', label: 'Notifications', icon: <BellIcon className="w-5 h-5" /> },
  { id: 'appearance', label: 'Appearance', icon: <PaintBrushIcon className="w-5 h-5" /> },
  { id: 'activity', label: 'Activity Log', icon: <ClipboardDocumentListIcon className="w-5 h-5" /> },
];

const ProfileSettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');

  const renderContent = () => {
    switch (activeTab) {
      case 'profile':
        return <ProfileInfoForm />;
      case 'security':
        return <SecuritySettingsForm />;
      case 'notifications':
        return <NotificationSettingsForm />;
      case 'appearance':
        return <AppearanceSettingsForm />;
      case 'activity':
        return <ActivityLog />;
      default:
        return null;
    }
  };

  return (
    <div className="dark:text-slate-200">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-slate-100 mb-6">My Profile & Settings</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Navigation */}
        <aside className="md:col-span-1">
          <nav className="space-y-1">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as SettingsTab)}
                className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg text-left transition-colors duration-150 ${
                  activeTab === tab.id
                    ? 'bg-sky-100 text-sky-700 dark:bg-sky-800 dark:text-sky-100'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100'
                }`}
              >
                {React.cloneElement(tab.icon, { className: 'w-5 h-5 mr-3' })}
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <main className="md:col-span-3">
          <div className="bg-white rounded-lg shadow-md border border-slate-200 dark:bg-slate-800 dark:border-slate-700">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default ProfileSettingsPage;