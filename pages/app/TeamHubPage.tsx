import React, { useState, useEffect, useCallback } from 'react';
import { Project, sanitizeProject, TeamEvent, Task } from '../../components/app/ProjectFormModal';
import { User, useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import EventsView from '../../components/app/EventsView';
import TeamDirectoryView from './TeamDirectoryView';
import MeetingInsightsView from '../../components/app/MeetingInsightsView';
import KnowledgeBaseView from '../../components/app/KnowledgeBaseView';
import MyWeekWidget from '../../components/app/MyWeekWidget';
import UpcomingEventsWidget from '../../components/app/UpcomingEventsWidget';
import TeamSnapshotWidget from '../../components/app/TeamSnapshotWidget';
import KnowledgeBaseWidget from '../../components/app/KnowledgeBaseWidget';
import QuickActionsWidget from '../../components/app/QuickActionsWidget';
import PortfolioBoard from '../../components/app/PortfolioBoard';
import TaskFormModal from '../../components/app/TaskFormModal';


type TeamHubView = 'dashboard' | 'board' | 'events' | 'directory' | 'meetings' | 'knowledge';

const TeamHubPage: React.FC = () => {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [activeView, setActiveView] = useState<TeamHubView>('dashboard');
    const [projects, setProjects] = useState<Project[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);

    const loadData = useCallback(() => {
        const savedProjects = localStorage.getItem('opaims-projects');
        const savedUsers = localStorage.getItem('opaims-users');
        if (savedProjects) setProjects(JSON.parse(savedProjects).map(sanitizeProject));
        if (savedUsers) setUsers(JSON.parse(savedUsers));
    }, []);

    useEffect(() => {
        loadData();
        window.addEventListener('storage', loadData);
        return () => window.removeEventListener('storage', loadData);
    }, [loadData]);
    
    const handleProjectsUpdate = (updatedProjects: Project[]) => {
        setProjects(updatedProjects);
        localStorage.setItem('opaims-projects', JSON.stringify(updatedProjects));
    };

    const handleSaveTask = (taskData: Omit<Task, 'id'> | Task) => {
        const isEditing = 'id' in taskData;
        if (!isEditing) {
            showToast("Creating new tasks from this view is not supported yet.", "error");
            return;
        }

        const editingTaskData = taskData;

        const projectId = projects.find(p => p.tasks.some(t => t.id === editingTaskData.id))?.id;
        if (!projectId) {
            showToast('Could not find parent project for this task.', 'error');
            return;
        }

        const updatedProjects = projects.map(p => {
            if (p.id === projectId) {
                const updatedTasks = p.tasks.map(t => t.id === editingTaskData.id ? editingTaskData : t);
                return { ...p, tasks: updatedTasks };
            }
            return p;
        });
        
        handleProjectsUpdate(updatedProjects);
        showToast(`Task updated successfully!`, 'success');
        setIsTaskModalOpen(false);
        setEditingTask(null);
    };

    const TABS: { id: TeamHubView, label: string }[] = [
        { id: 'dashboard', label: 'My Dashboard' },
        { id: 'board', label: 'Task Board' },
        { id: 'events', label: 'Events' },
        { id: 'directory', label: 'Team Directory' },
        { id: 'meetings', label: 'Meeting Insights' },
        { id: 'knowledge', label: 'Knowledge Base' },
    ];

    const renderContent = () => {
        switch (activeView) {
            case 'board':
                const userProjects = projects.filter(p => p.ownerId === user?.id || (p.teamMemberIds || []).includes(user?.id || ''));
                return <PortfolioBoard projects={userProjects} allUsers={users} onEditTask={(task) => {setEditingTask(task); setIsTaskModalOpen(true);}} />;
            case 'events':
                return <EventsView />;
            case 'directory':
                return <TeamDirectoryView />;
            case 'meetings':
                return <MeetingInsightsView />;
            case 'knowledge':
                return <KnowledgeBaseView />;
            case 'dashboard':
            default:
                return (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-3">
                            <QuickActionsWidget setActiveView={setActiveView} />
                        </div>
                        <div className="lg:col-span-2 space-y-6">
                            <MyWeekWidget projects={projects} onProjectsUpdate={handleProjectsUpdate} />
                        </div>
                        <div className="lg:col-span-1 space-y-6">
                            <UpcomingEventsWidget />
                            <TeamSnapshotWidget projects={projects} users={users} onNavigate={() => setActiveView('directory')} />
                            <KnowledgeBaseWidget onNavigate={() => setActiveView('knowledge')} />
                        </div>
                    </div>
                );
        }
    };
    
    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Team Hub</h1>
            
            <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-6 overflow-x-auto">
                    {TABS.map(tab => (
                       <button key={tab.id} onClick={() => setActiveView(tab.id)} className={`capitalize whitespace-nowrap py-3 px-1 border-b-2 text-sm font-medium ${activeView === tab.id ? 'border-sky-500 text-sky-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>
                           {tab.label}
                        </button>
                    ))}
                </nav>
            </div>
            
            <div>{renderContent()}</div>

            {isTaskModalOpen && editingTask && (
                <TaskFormModal
                    isOpen={isTaskModalOpen}
                    onClose={() => setIsTaskModalOpen(false)}
                    onSave={handleSaveTask}
                    taskData={editingTask}
                    project={projects.find(p => p.tasks.some(t => t.id === editingTask.id))!}
                    allUsers={users}
                />
            )}
        </div>
    );
};

export default TeamHubPage;