
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';

interface SwitchProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

const ToggleSwitch: React.FC<SwitchProps> = ({ label, description, checked, onChange, disabled }) => {
  return (
    <div className="flex justify-between items-center py-4">
      <div className="flex-grow">
        <p className="text-sm font-medium text-gray-900">{label}</p>
        <p className="text-sm text-gray-500">{description}</p>
      </div>
      <button
        type="button"
        className={`${
          checked ? 'bg-sky-600' : 'bg-gray-200'
        } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 disabled:opacity-50`}
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        disabled={disabled}
      >
        <span
          aria-hidden="true"
          className={`${
            checked ? 'translate-x-5' : 'translate-x-0'
          } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
        />
      </button>
    </div>
  );
};

const NotificationSettingsForm: React.FC = () => {
    const { user, updateCurrentUser } = useAuth();
    const { showToast } = useToast();
    const [prefs, setPrefs] = useState(user?.notificationPreferences || {
        newTasks: true,
        mentions: true,
        weeklySummary: false,
    });
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (user?.notificationPreferences) {
            setPrefs(user.notificationPreferences);
        }
    }, [user]);

    const handlePreferenceChange = async (key: keyof typeof prefs, value: boolean) => {
        const newPrefs = { ...prefs, [key]: value };
        setPrefs(newPrefs);
        
        try {
            await updateCurrentUser({ notificationPreferences: newPrefs });
            showToast('Notification settings saved.', 'success');
        } catch (error) {
            showToast('Failed to save settings.', 'error');
        }
    };
    
    return (
        <div>
            <div className="p-6 space-y-2">
                <div>
                    <h3 className="text-lg font-semibold text-gray-800">Email Notifications</h3>
                    <p className="text-sm text-gray-500">Choose how you want to be notified.</p>
                </div>
                <div className="divide-y divide-gray-200">
                     <ToggleSwitch
                        label="New Task Assignments"
                        description="Get an email when a new task is assigned to you."
                        checked={prefs.newTasks}
                        onChange={(value) => handlePreferenceChange('newTasks', value)}
                        disabled={isLoading}
                    />
                     <ToggleSwitch
                        label="Mentions in Comments"
                        description="Get an email when someone @mentions you in a task comment."
                        checked={prefs.mentions}
                        onChange={(value) => handlePreferenceChange('mentions', value)}
                        disabled={isLoading}
                    />
                    <ToggleSwitch
                        label="Weekly Activity Summary"
                        description="Receive a summary of your team's activity at the end of each week."
                        checked={prefs.weeklySummary}
                        onChange={(value) => handlePreferenceChange('weeklySummary', value)}
                        disabled={isLoading}
                    />
                </div>
            </div>
        </div>
    );
};

export default NotificationSettingsForm;
