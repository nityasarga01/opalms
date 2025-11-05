import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { PERMISSIONS, Permission } from '../../services/permissions';

// Import all necessary icons
import HomeIcon from '../icons/HomeIcon';
import FinancialsIcon from '../icons/FinancialsIcon';
import GrantAiIcon from '../icons/GrantAiIcon';
import LogframeIcon from '../icons/LogframeIcon';
import MouIcon from '../icons/MouIcon';
import ProjectCalendarIcon from '../icons/ProjectCalendarIcon';
import ProjectsIcon from '../icons/ProjectsIcon'; 
import ReportIcon from '../icons/ReportIcon';
import TeamHubIcon from '../icons/TeamHubIcon';
import UserManagementIcon from '../icons/UserManagementIcon';
import UserProfileIcon from '../icons/UserProfileIcon';
import SubscriptionIcon from '../icons/SubscriptionIcon';
import SettingsIcon from '../icons/SettingsIcon';
import DashboardIcon from '../icons/DashboardIcon';
import BuildingOfficeIcon from '../icons/BuildingOfficeIcon';
import TemplatesIcon from '../icons/TemplatesIcon';
import LogoutIcon from '../icons/LogoutIcon';
import ShieldCheckIcon from '../icons/ShieldCheckIcon';
import ClipboardDocumentListIcon from '../icons/ClipboardDocumentListIcon';
import ArrowUpCircleIcon from '../icons/ArrowUpCircleIcon';

interface NavItemProps {
  to: string;
  icon: React.FC<React.SVGProps<SVGSVGElement>>;
  label: string;
}

interface NavGroupProps {
  title: string;
  children: React.ReactNode;
}

const NavItem: React.FC<NavItemProps> = ({ to, icon: Icon, label }) => {
    const activeLinkClass = 'bg-sky-100 text-sky-700 dark:bg-sky-800 dark:text-sky-100';
    const inactiveLinkClass = 'text-gray-600 hover:bg-slate-100 hover:text-gray-900 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100';

    return (
        <li>
            <NavLink
                to={to}
                className={({ isActive }) => `
                    flex items-center p-3 my-1 rounded-lg transition-colors duration-150 ease-in-out
                    ${isActive ? activeLinkClass : inactiveLinkClass}
                `}
                title={label}
            >
                <Icon className="w-6 h-6 flex-shrink-0" />
                <span className="ml-4 font-medium truncate">{label}</span>
            </NavLink>
        </li>
    );
};

const NavGroup: React.FC<NavGroupProps> = ({ title, children }) => (
    <div>
        <h3 className="px-3 mt-4 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">{title}</h3>
        <ul>{children}</ul>
    </div>
);

const navLinksConfig: {
    group?: string,
    links: { label: string; path: string; icon: React.FC<React.SVGProps<SVGSVGElement>>; permission: Permission }[]
}[] = [
    {
        group: 'Main',
        links: [
            { label: 'Platform Dashboard', path: '/app/super-admin-dashboard', icon: DashboardIcon, permission: PERMISSIONS.VIEW_SUPER_ADMIN_DASHBOARD },
            { label: 'Dashboard', path: '/app/organization-dashboard', icon: HomeIcon, permission: PERMISSIONS.VIEW_ORGANIZATION_DASHBOARD },
            { label: 'Projects', path: '/app/projects', icon: ProjectsIcon, permission: PERMISSIONS.VIEW_PROJECTS_LIST },
            { label: 'Team Hub', path: '/app/team-hub', icon: TeamHubIcon, permission: PERMISSIONS.VIEW_TEAM_HUB },
            { label: 'Calendar', path: '/app/project-calendar', icon: ProjectCalendarIcon, permission: PERMISSIONS.VIEW_CALENDAR },
            { label: 'Reports', path: '/app/reports', icon: ReportIcon, permission: PERMISSIONS.VIEW_REPORTS },
        ]
    },
    {
        group: 'Tools & Planning',
        links: [
            { label: 'MOU Tracker', path: '/app/mou-tracker', icon: MouIcon, permission: PERMISSIONS.VIEW_MOU_TRACKER },
            { label: 'M&E LogFrames', path: '/app/me-logframes', icon: LogframeIcon, permission: PERMISSIONS.VIEW_LOGFRAMES },
            { label: 'Grant Proposal AI', path: '/app/grant-proposal-ai', icon: GrantAiIcon, permission: PERMISSIONS.VIEW_GRANT_PROPOSAL_AI },
            { label: 'Financials', path: '/app/financials', icon: FinancialsIcon, permission: PERMISSIONS.VIEW_FINANCIALS },
            { label: 'Project Templates', path: '/app/project-templates', icon: TemplatesIcon, permission: PERMISSIONS.VIEW_TEMPLATES },
        ]
    },
     {
        group: 'Administration',
        links: [
          { label: 'User Management', path: '/app/user-management', icon: UserManagementIcon, permission: PERMISSIONS.VIEW_USER_MANAGEMENT },
          { label: 'Roles & Permissions', path: '/app/role-management', icon: ShieldCheckIcon, permission: PERMISSIONS.VIEW_ROLE_MANAGEMENT },
          { label: 'Audit Log', path: '/app/audit-log', icon: ClipboardDocumentListIcon, permission: PERMISSIONS.VIEW_AUDIT_LOG },
          { label: 'Organization Mgt.', path: '/app/organization-management', icon: BuildingOfficeIcon, permission: PERMISSIONS.PLATFORM_MANAGE_ORGANIZATIONS },
          { label: 'Platform Settings', path: '/app/platform-settings', icon: SettingsIcon, permission: PERMISSIONS.PLATFORM_MANAGE_SETTINGS },
        ]
    }
];

const settingsLinks = [
  { label: 'Profile & Settings', path: '/app/profile-settings', icon: UserProfileIcon },
  { label: 'Organization Settings', path: '/app/organization-settings', icon: SettingsIcon, permission: PERMISSIONS.VIEW_ORGANIZATION_SETTINGS },
  { label: 'My Subscription', path: '/app/my-subscription', icon: SubscriptionIcon, permission: PERMISSIONS.VIEW_BILLING_AND_SUBSCRIPTION },
  { label: 'Upgrade Plan', path: '/app/subscriptions', icon: ArrowUpCircleIcon, permission: PERMISSIONS.VIEW_BILLING_AND_SUBSCRIPTION },
];


const Sidebar: React.FC = () => {
    const { user, logout, can } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!user) return null;

    return (
        <aside className="flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 w-64">
            <div className="h-20 flex items-center border-b border-slate-200 dark:border-slate-800 px-6">
                <Link to="/app" className="flex items-center">
                    <img src="https://i.imgur.com/K72E304.png" alt="OPAIMS Logo" className="w-8 h-8 rounded-md mr-2" />
                    <span className="text-2xl font-bold text-sky-700 dark:text-sky-400">OPAIMS</span>
                </Link>
            </div>
            
            <nav className="flex-1 px-3 py-4 overflow-y-auto">
                {navLinksConfig.map((group, index) => {
                    const visibleLinks = group.links.filter(link => can(link.permission));
                    if (visibleLinks.length === 0) return null;
                    return (
                        <NavGroup key={group.group || index} title={group.group || ''}>
                            {visibleLinks.map(link => (
                                <NavItem key={link.path} to={link.path} icon={link.icon} label={link.label} />
                            ))}
                        </NavGroup>
                    )
                })}
            </nav>

            <div className="px-3 py-4 border-t border-slate-200 dark:border-slate-800">
                <NavGroup title="Settings">
                    {settingsLinks.filter(link => !link.permission || can(link.permission)).map(link => (
                        <NavItem key={link.path} to={link.path} icon={link.icon} label={link.label} />
                    ))}
                     <li>
                        <button
                            onClick={handleLogout}
                            className="flex items-center p-3 my-1 rounded-lg w-full text-left text-gray-600 hover:bg-slate-100 hover:text-gray-900 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100"
                            title="Logout"
                        >
                            <LogoutIcon className="w-6 h-6" />
                            <span className="ml-4 font-medium truncate">Logout</span>
                        </button>
                    </li>
                </NavGroup>
            </div>
        </aside>
    );
}

export default Sidebar;