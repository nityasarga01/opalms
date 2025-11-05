import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Button from '../../components/Button';
import ProjectFormModal, { Project, MOU, sanitizeProject, ProjectTemplate } from '../../components/app/ProjectFormModal';
import PlusIcon from '../../components/icons/PlusIcon';
import ProjectsIcon from '../../components/icons/ProjectsIcon';
import ProjectCard from '../../components/app/ProjectCard';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';
import { PERMISSIONS } from '../../services/permissionService';
import { apiClient } from '../../utils/apiClient';
import LoadingSpinner from '../../components/app/LoadingSpinner';

const MyProjectsPage: React.FC = () => {
    const { user, can } = useAuth();
    const { showToast } = useToast();
    
    const [allProjects, setAllProjects] = useState<Project[]>([]);
    const [mous, setMous] = useState<MOU[]>([]);
    const [templates, setTemplates] = useState<ProjectTemplate[]>([]);
    
    const [isLoading, setIsLoading] = useState(true);
    const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
    const [editingProject, setEditingProject] = useState<Project | null>(null);

    const fetchData = useCallback(async () => {
        try {
            // In a real app, these would be separate API calls.
            // For now, we continue to load non-project data from localStorage.
            const { data: projectsData } = await apiClient('/projects');
            setAllProjects(projectsData.map(sanitizeProject));
            
            const savedMous = localStorage.getItem('opaims-mous');
            setMous(savedMous ? JSON.parse(savedMous) : []);
            
            const savedTemplates = localStorage.getItem('opaims-project-templates');
            setTemplates(savedTemplates ? JSON.parse(savedTemplates) : []);

        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Failed to load project data.', 'error');
        } finally {
            setIsLoading(false);
        }
    }, [showToast]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const projectsToDisplay = useMemo(() => {
        if (!user) return [];
        if (can(PERMISSIONS.PROJECT_VIEW_ALL)) {
            return allProjects;
        }
        return allProjects.filter(p => p.ownerId === user.id || (p.teamMemberIds || []).includes(user.id));
    }, [allProjects, user, can]);


    const handleOpenProjectModal = (project?: Project) => {
        setEditingProject(project || null);
        setIsProjectModalOpen(true);
    };

    const handleCloseProjectModal = () => {
        setIsProjectModalOpen(false);
        setEditingProject(null);
    };
    
    const handleDeleteProject = async (projectId: string) => {
        const projectToDelete = allProjects.find(p => p.id === projectId);
        if (!projectToDelete || !can(PERMISSIONS.PROJECT_DELETE, projectToDelete) || !user) {
            showToast("You don't have permission to delete this project.", 'error');
            return;
        }
        if (window.confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
            try {
                await apiClient(`/projects/${projectId}`, { method: 'DELETE' });
                setAllProjects(prev => prev.filter(p => p.id !== projectId));
                showToast('Project deleted successfully.', 'info');
            } catch (error) {
                showToast(error instanceof Error ? error.message : 'Failed to delete project.', 'error');
            }
        }
    };

    const handleSaveProject = async (projectData: Project | Omit<Project, 'id' | 'status'>) => {
        if (!user) return;
        try {
            if ('id' in projectData) { // Editing existing project
                if (!can(PERMISSIONS.PROJECT_EDIT_DETAILS, projectData)) {
                    showToast("You don't have permission to edit this project.", 'error');
                    return;
                }
                const { data: updatedProjectData } = await apiClient(`/projects/${projectData.id}`, {
                    method: 'PUT',
                    body: projectData,
                });
                const updatedProject = sanitizeProject(updatedProjectData);
                setAllProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p));
                showToast('Project updated successfully!', 'success');
            } else { // Creating new project
                if (!can(PERMISSIONS.PROJECT_CREATE)) {
                    showToast("You don't have permission to create projects.", 'error');
                    return;
                }
                 const projectStatus = new Date(projectData.startDate) > new Date() ? 'Planning' : 'Ongoing';
                 const newProjectPayload = {
                    ...projectData,
                    status: projectStatus,
                    ownerId: user.id
                 }
                const { data: newProjectData } = await apiClient('/projects', {
                    method: 'POST',
                    body: newProjectPayload
                });
                setAllProjects(prevProjects => [...prevProjects, sanitizeProject(newProjectData)]);
                showToast('Project created successfully!', 'success');
            }
            handleCloseProjectModal();
        } catch(error) {
             showToast(error instanceof Error ? error.message : 'Failed to save project.', 'error');
        }
    };

    if (isLoading) {
        return <LoadingSpinner text="Loading projects..." />;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">My Projects</h1>
                {can(PERMISSIONS.PROJECT_CREATE) && (
                    <Button
                        variant="secondary"
                        onClick={() => handleOpenProjectModal()}
                        leftIcon={<PlusIcon className="w-5 h-5" />}
                    >
                        Create New Project
                    </Button>
                )}
            </div>

            {projectsToDisplay.length === 0 ? (
                <div className="bg-white p-8 rounded-lg shadow-md text-center mt-6">
                    <ProjectsIcon className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                    <h2 className="text-xl font-semibold text-gray-700 mb-2">No Projects Found</h2>
                    <p className="text-gray-500">You have not been assigned to any projects yet, or no projects have been created.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
                    {projectsToDisplay.map(project => (
                        <ProjectCard key={project.id} project={project} onDelete={handleDeleteProject}/>
                    ))}
                </div>
            )}

            {isProjectModalOpen && (
                <ProjectFormModal
                    isOpen={isProjectModalOpen}
                    onClose={handleCloseProjectModal}
                    onSave={handleSaveProject}
                    projectData={editingProject}
                    projectTemplates={templates}
                    mous={mous}
                />
            )}
        </div>
    );
};

export default MyProjectsPage;
