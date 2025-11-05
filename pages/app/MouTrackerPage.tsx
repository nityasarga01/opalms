
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { MOU, Project, sanitizeProject, MOUDDeliverable, sanitizeMOU } from '../../components/app/ProjectFormModal';
import Button from '../../components/Button';
import PlusIcon from '../../components/icons/PlusIcon';
import MouCard from '../../components/app/MouCard';
import MouFormModal from '../../components/app/MouFormModal';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';
import MOUAnalysisModal from '../../components/app/MOUAnalysisModal';
import WandSparklesIcon from '../../components/icons/WandSparklesIcon';
import LoadingSpinner from '../../components/app/LoadingSpinner';
import { apiClient } from '../../utils/apiClient';

const MouTrackerPage: React.FC = () => {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [mous, setMous] = useState<MOU[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isAnalysisModalOpen, setIsAnalysisModalOpen] = useState(false);
    const [editingMou, setEditingMou] = useState<MOU | null>(null);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [mousRes, projectsRes] = await Promise.all([
                apiClient('/mous'),
                apiClient('/projects'),
            ]);
            setMous(mousRes.data.map(sanitizeMOU));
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

    const handleOpenFormModal = (mou?: MOU) => {
        setEditingMou(mou || null);
        setIsFormModalOpen(true);
    };

    const handleSaveMou = async (mouData: MOU, assignedProjectIds: string[]) => {
        const isEditing = !!mouData.id;
        try {
            const savedMou = isEditing
                ? (await apiClient(`/mous/${mouData.id}`, { method: 'PUT', body: mouData })).data
                : (await apiClient('/mous', { method: 'POST', body: mouData })).data;
            
            showToast(`MOU ${isEditing ? 'updated' : 'created'} successfully!`, 'success');

            // Update project assignments
            const currentAssignments = projects.filter(p => p.mouId === savedMou.id).map(p => p.id);
            const toAssign = assignedProjectIds.filter(id => !currentAssignments.includes(id));
            const toUnassign = currentAssignments.filter(id => !assignedProjectIds.includes(id));
            
            const updates = [
                ...toAssign.map(projectId => apiClient(`/projects/${projectId}`, { method: 'PUT', body: { mouId: savedMou.id } })),
                ...toUnassign.map(projectId => apiClient(`/projects/${projectId}`, { method: 'PUT', body: { mouId: null } })),
            ];

            await Promise.all(updates);

        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Failed to save MOU.', 'error');
        } finally {
            setIsFormModalOpen(false);
            setEditingMou(null);
            loadData(); // Reload all data from source of truth
        }
    };
    
    const handleSaveFromAnalysis = async (mouData: Omit<MOU, 'id'>, assignedProjectIds: string[]) => {
        try {
            const { data: newMou } = await apiClient('/mous', { method: 'POST', body: mouData });
             const updates = assignedProjectIds.map(projectId => 
                apiClient(`/projects/${projectId}`, { method: 'PUT', body: { mouId: newMou.id } })
            );
            await Promise.all(updates);
            showToast('MOU created successfully from analysis!', 'success');
        } catch (error) {
             showToast(error instanceof Error ? error.message : 'Failed to save MOU.', 'error');
        } finally {
            loadData();
        }
    };

    const handleDeleteMou = async (mouId: string) => {
        if (window.confirm('Are you sure you want to delete this MOU? This will also unlink it from any projects.')) {
            try {
                await apiClient(`/mous/${mouId}`, { method: 'DELETE' });
                // Unlinking from projects should ideally be handled by the backend, but we can do it here if needed.
                // For simplicity, we just reload data which will reflect the change.
                showToast('MOU deleted.', 'info');
                loadData();
            } catch (error) {
                 showToast(error instanceof Error ? error.message : 'Failed to delete MOU.', 'error');
            }
        }
    };
    
    if (isLoading) {
        return <LoadingSpinner text="Loading MOUs..." />;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">MOU Tracker</h1>
                <div className="flex gap-2">
                     <Button variant="outline" onClick={() => handleOpenFormModal()} leftIcon={<PlusIcon className="w-5 h-5"/>}>
                        Create Manually
                    </Button>
                    <Button variant="secondary" onClick={() => setIsAnalysisModalOpen(true)} leftIcon={<WandSparklesIcon className="w-5 h-5"/>}>
                        Analyze & Create
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {mous.map(mou => (
                    <MouCard 
                        key={mou.id} 
                        mou={mou} 
                        allProjects={projects} 
                        onEdit={handleOpenFormModal} 
                        onDelete={handleDeleteMou}
                    />
                ))}
            </div>
            {mous.length === 0 && <p className="text-center text-gray-500 py-8">No MOUs tracked yet.</p>}

            {isFormModalOpen && (
                <MouFormModal
                    isOpen={isFormModalOpen}
                    onClose={() => setIsFormModalOpen(false)}
                    onSave={handleSaveMou}
                    mouData={editingMou}
                    allProjects={projects}
                />
            )}
             {isAnalysisModalOpen && (
                <MOUAnalysisModal
                    isOpen={isAnalysisModalOpen}
                    onClose={() => setIsAnalysisModalOpen(false)}
                    onSave={handleSaveFromAnalysis}
                    allProjects={projects}
                />
            )}
        </div>
    );
};

export default MouTrackerPage;