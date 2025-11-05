
import React, { useState, useEffect, useCallback } from 'react';
import { LogFrame, Project, sanitizeProject, LogFrameRow } from '../../components/app/ProjectFormModal';
import Button from '../../components/Button';
import PlusIcon from '../../components/icons/PlusIcon';
import LogFrameCard from '../../components/app/LogFrameCard';
import LogFrameBuilderView from '../../components/app/LogFrameBuilderView';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/app/LoadingSpinner';
import { apiClient } from '../../utils/apiClient';

const LogFramesPage: React.FC = () => {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [logframes, setLogframes] = useState<LogFrame[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [view, setView] = useState<'list' | 'builder'>('list');
    const [activeLogFrame, setActiveLogFrame] = useState<LogFrame | null>(null);
    const [projectForNewLogFrame, setProjectForNewLogFrame] = useState<string>('');

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [logframesRes, projectsRes] = await Promise.all([
                apiClient('/logframes'),
                apiClient('/projects'),
            ]);
            setLogframes(logframesRes.data);
            setProjects(projectsRes.data.map(sanitizeProject));
        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Failed to load data.', 'error');
        } finally {
            setIsLoading(false);
        }
    }, [showToast]);

    useEffect(() => { 
        loadData();
        window.addEventListener('storage', loadData);
        return () => window.removeEventListener('storage', loadData);
    }, [loadData]);
    
    const handleCreateNew = () => {
        if (!projectForNewLogFrame) {
            showToast('Please select a project to create a LogFrame for.', 'error');
            return;
        }
        const project = projects.find(p => p.id === projectForNewLogFrame);
        if (!project) return;
        
        const newGoalRow: LogFrameRow = {
            id: `row-goal-${Date.now()}`,
            parentId: null,
            level: 'goal',
            summary: project.description || `Overall goal for ${project.name}`,
            indicators: [],
            assumptions: ''
        };

        const newLogFrame: LogFrame = {
            id: '', // Will be assigned by backend
            projectId: project.id,
            projectName: project.name,
            title: 'Main LogFrame',
            rows: [newGoalRow]
        };
        setActiveLogFrame(newLogFrame);
        setView('builder');
    };

    const handleEdit = (logframe: LogFrame) => {
        setActiveLogFrame(logframe);
        setView('builder');
    };

    const handleSave = async (updatedLogFrame: LogFrame) => {
        const isNew = !updatedLogFrame.id;
        try {
            if (isNew) {
                const { id, ...payload } = updatedLogFrame;
                await apiClient('/logframes', { method: 'POST', body: payload });
            } else {
                await apiClient(`/logframes/${updatedLogFrame.id}`, { method: 'PUT', body: updatedLogFrame });
            }
            showToast('LogFrame saved successfully!', 'success');
            setView('list');
            setActiveLogFrame(null);
            loadData();
        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Failed to save LogFrame.', 'error');
        }
    };

    const handleDelete = async (logframeId: string) => {
        if (window.confirm('Are you sure you want to delete this LogFrame?')) {
            try {
                await apiClient(`/logframes/${logframeId}`, { method: 'DELETE' });
                showToast('LogFrame deleted.', 'info');
                loadData();
            } catch (error) {
                 showToast(error instanceof Error ? error.message : 'Failed to delete LogFrame.', 'error');
            }
        }
    };
    
    if (isLoading) {
        return <LoadingSpinner text="Loading LogFrames..." />;
    }

    if (view === 'builder' && activeLogFrame) {
        return <LogFrameBuilderView 
            initialLogFrame={activeLogFrame}
            project={projects.find(p => p.id === activeLogFrame.projectId)}
            onSave={handleSave}
            onBack={() => setView('list')}
        />
    }

    return (
        <div className="space-y-6">
             <div className="flex justify-between items-center flex-wrap gap-4">
                <h1 className="text-3xl font-bold text-gray-800">M&E LogFrames</h1>
                <div className="flex gap-2 items-center">
                    <select value={projectForNewLogFrame} onChange={e => setProjectForNewLogFrame(e.target.value)} className="py-2 px-3 border border-gray-300 rounded-md bg-white">
                        <option value="">-- Select Project to Start --</option>
                        {projects.filter(p => !logframes.some(lf => lf.projectId === p.id)).map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                    </select>
                    <Button variant="secondary" onClick={handleCreateNew} disabled={!projectForNewLogFrame} leftIcon={<PlusIcon className="w-5 h-5"/>}>
                        Create LogFrame
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {logframes.map(lf => (
                    <LogFrameCard 
                        key={lf.id}
                        logframe={lf}
                        project={projects.find(p => p.id === lf.projectId)}
                        onEdit={() => handleEdit(lf)}
                        onDelete={() => handleDelete(lf.id)}
                    />
                ))}
            </div>
             {logframes.length === 0 && <p className="text-center text-gray-500 py-8">No LogFrames created yet. Select a project and click 'Create' to start.</p>}
        </div>
    );
};

export default LogFramesPage;