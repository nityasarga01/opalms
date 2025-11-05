
import React from 'react';
import { useAuth, ThemePreference } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import SunIcon from '../icons/SunIcon';
import MoonIcon from '../icons/MoonIcon';
import ComputerDesktopIcon from '../icons/ComputerDesktopIcon';
import CheckCircleIcon from '../icons/CheckCircleIcon';

interface ThemeCardProps {
    label: string;
    icon: React.ReactNode;
    isActive: boolean;
    onClick: () => void;
}

const ThemeCard: React.FC<ThemeCardProps> = ({ label, icon, isActive, onClick }) => {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`relative p-4 rounded-lg border-2 w-full text-center transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-800 focus:ring-sky-500
                ${isActive 
                    ? 'border-sky-500 bg-sky-50 dark:bg-sky-900/50 shadow-lg' 
                    : 'border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 hover:border-sky-400 hover:shadow-md'
                }`
            }
        >
            {isActive && (
                <div className="absolute top-2 right-2 text-sky-500">
                    <CheckCircleIcon className="w-5 h-5"/>
                </div>
            )}
            <div className="w-16 h-16 mx-auto mb-3 flex items-center justify-center text-gray-600 dark:text-slate-300">
                {icon}
            </div>
            <p className="font-semibold text-gray-800 dark:text-slate-100">{label}</p>
        </button>
    );
};


const AppearanceSettingsForm: React.FC = () => {
    const { user, updateCurrentUser } = useAuth();
    const { showToast } = useToast();

    const currentTheme = user?.theme || 'system';

    const handleThemeChange = async (theme: ThemePreference) => {
        try {
            await updateCurrentUser({ theme });
            showToast(`Theme set to ${theme}.`, 'success');
        } catch (error) {
            showToast('Failed to update theme.', 'error');
        }
    };

    return (
        <div>
            <div className="p-6 space-y-2">
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-100">Appearance</h3>
                    <p className="text-sm text-gray-500 dark:text-slate-400">Customize how OPAIMS looks on your device.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                    <ThemeCard 
                        label="Light"
                        icon={<SunIcon className="w-12 h-12" />}
                        isActive={currentTheme === 'light'}
                        onClick={() => handleThemeChange('light')}
                    />
                    <ThemeCard 
                        label="Dark"
                        icon={<MoonIcon className="w-12 h-12" />}
                        isActive={currentTheme === 'dark'}
                        onClick={() => handleThemeChange('dark')}
                    />
                    <ThemeCard 
                        label="System"
                        icon={<ComputerDesktopIcon className="w-12 h-12" />}
                        isActive={currentTheme === 'system'}
                        onClick={() => handleThemeChange('system')}
                    />
                </div>
                 <p className="text-xs text-center text-gray-500 dark:text-slate-400 pt-4">
                    "System" will automatically switch between Light and Dark mode to match your computer's settings.
                </p>
            </div>
        </div>
    );
};

export default AppearanceSettingsForm;