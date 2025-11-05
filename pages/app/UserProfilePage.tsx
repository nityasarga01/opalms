
import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, UserRole } from '../../contexts/AuthContext';
import { Project, sanitizeProject } from '../../components/app/ProjectFormModal';
import Avatar from '../../components/app/Avatar';
import Button from '../../components/Button';
import ArrowLeftIcon from '../../components/icons/ArrowLeftIcon';
import StatCard from '../../components/app/StatCard';
import ProjectsIcon from '../../components/icons/ProjectsIcon';
import ClipboardDocumentCheckIcon from '../../components/icons/ClipboardDocumentCheckIcon';
import ProjectCard from '../../components/app/ProjectCard';
import UserActivityFeed from '../../components/app/UserActivityFeed';
import BuildingOfficeIcon from '../../components/icons/BuildingOfficeIcon';
import ClipboardDocumentListIcon from '../../components/icons/ClipboardDocumentListIcon';

type ProfileTab = 'overview' | 'projects' | 'activity';

const formatRoleName = (role: UserRole) => {
    if (role === 'ngo_admin') return 'Organization Admin';
    return role.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
};

const UserProfilePage: React.FC = () => {
    const { userId } = useParams<{ userId: string }>();
    const navigate = useNavigate();
    const [user, setUser] = useState<User | null>(null);
    const [projects, setProjects] = useState<Project[]>([]);
    const [allProjects, setAllProjects] = useState<Project[]>([]);
    const [activeTab, setActiveTab] = useState<ProfileTab>('overview');

    useEffect(() => {
        const allUsers = JSON.parse(localStorage.getItem('opaims-users') || '[]') as User[];
        const foundUser = allUsers.find(u => u.id === userId);
        setUser(foundUser || null);

        const allProjs = JSON.parse(localStorage.getItem('opaims-projects') || '[]').map(sanitizeProject) as Project[];
        setAllProjects(allProjs);
        if (foundUser) {
            const userProjects = allProjs.filter(p => p.ownerId === foundUser.id || (p.teamMemberIds || []).includes(foundUser.id));
            setProjects(userProjects);
        }

    }, [userId]);

    const openTasksCount = useMemo(() => {
        return projects.flatMap(p => p.tasks).filter(t => t.assigneeId === user?.id && t.status !== 'Done').length;
    }, [projects, user]);

    const completedTasksCount = useMemo(() => {
        return projects.flatMap(p => p.tasks).filter(t => t.assigneeId === user?.id && t.status === 'Done').length;
    }, [projects, user]);

    const TABS: { id: ProfileTab; label: string; icon: React.ReactNode }[] = [
        { id: 'overview', label: 'Overview', icon: <BuildingOfficeIcon className="w-5 h-5" /> },
        { id: 'projects', label: `Projects (${projects.length})`, icon: <ProjectsIcon className="w-5 h-5" /> },
        { id: 'activity', label: 'Activity', icon: <ClipboardDocumentListIcon className="w-5 h-5" /> },
    ];
    
    const renderContent = () => {
        switch(activeTab) {
            case 'projects':
                return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                        {projects.length === 0 ? <p>This user is not assigned to any projects.</p> : projects.map(p => <ProjectCard key={p.id} project={p} onDelete={()=>{}}/>)}
                    </div>
                );
            case 'activity':
                return <UserActivityFeed user={user!} projects={projects} />;
            case 'overview':
            default:
                 return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6">
                        <StatCard title="Assigned Projects" value={projects.length.toString()} icon={<ProjectsIcon className="w-6 h-6 text-blue-600" />} />
                        <StatCard title="Open Tasks" value={openTasksCount.toString()} icon={<ClipboardDocumentCheckIcon className="w-6 h-6 text-yellow-600" />} description={`${completedTasksCount} tasks completed`} />
                    </div>
                 );
        }
    }

    if (!user) {
        return <div className="p-8 text-center">User not found.</div>;
    }

    return (
        <div className="space-y-6">
            <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="text-sky-600 hover:text-sky-800 hover:bg-sky-100">
                <ArrowLeftIcon className="w-4 h-4 mr-2" /> Back
            </Button>
            
            {/* Header */}
            <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200 flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6">
                <Avatar name={user.fullName} imageUrl={user.avatarUrl} className="w-24 h-24 text-4xl flex-shrink-0" />
                <div className="text-center sm:text-left">
                    <h1 className="text-3xl font-bold text-gray-800">{user.fullName}</h1>
                    <p className="text-lg text-gray-500">{formatRoleName(user.role)}</p>
                    <a href={`mailto:${user.email}`} className="text-sky-600 hover:underline text-sm">{user.email}</a>
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Tabs">
                    {TABS.map(tab => (
                       <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center space-x-2 whitespace-nowrap py-3 px-1 border-b-2 text-sm font-medium transition-colors duration-150
                                ${
                                    activeTab === tab.id
                                        ? 'border-sky-500 text-sky-600'
                                        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                                }
                            `}
                        >
                           {tab.icon} <span>{tab.label}</span>
                        </button>
                    ))}
                </nav>
            </div>

            {/* Tab Content */}
            <div className="mt-6">
                {renderContent()}
            </div>
        </div>
    );
};

export default UserProfilePage;
