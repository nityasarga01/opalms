
import React, { useState, useEffect } from 'react';
import { User } from '../../contexts/AuthContext';
import { Project } from './ProjectFormModal';
import Button from '../Button';
import CloseIcon from '../icons/CloseIcon';

interface ProjectAssignmentModalProps {
    isOpen: boolean;
    onClose: () => void;
    user: User;
    allProjects: Project[];
    onSave: (userId: string, assignedProjectIds: string[]) => void;
}

const ProjectAssignmentModal: React.FC<ProjectAssignmentModalProps> = ({ isOpen, onClose, user, allProjects, onSave }) => {
    const [assignedIds, setAssignedIds] = useState<string[]>([]);
    
    useEffect(() => {
        if (user) {
            const initialAssignments = allProjects
                .filter(p => (p.teamMemberIds || []).includes(user.id) || p.ownerId === user.id)
                .map(p => p.id);
            setAssignedIds(initialAssignments);
        }
    }, [user, allProjects, isOpen]);

    const handleToggle = (projectId: string) => {
        setAssignedIds(prev =>
            prev.includes(projectId) ? prev.filter(id => id !== projectId) : [...prev, projectId]
        );
    };

    const handleSave = () => {
        onSave(user.id, assignedIds);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-[80]">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center p-4 border-b">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">Manage Assignments</h2>
                        <p className="text-sm text-gray-600">For {user.fullName}</p>
                    </div>
                    <button onClick={onClose} className="p-1 rounded-md hover:bg-slate-200">
                        <CloseIcon className="w-6 h-6 text-gray-600" />
                    </button>
                </div>
                <div className="p-6 space-y-4 overflow-y-auto">
                    <h3 className="text-lg font-medium">Assign to Projects</h3>
                    <div className="mt-4 space-y-2 max-h-96 overflow-y-auto border p-3 rounded-md bg-slate-50">
                        {allProjects.map(project => {
                            const isOwner = project.ownerId === user.id;
                            return (
                                <div key={project.id} className={`flex items-center p-2 rounded-md ${isOwner ? 'bg-slate-200' : 'hover:bg-slate-100'}`}>
                                    <input
                                        type="checkbox"
                                        id={`proj-assign-${project.id}`}
                                        checked={assignedIds.includes(project.id)}
                                        onChange={() => handleToggle(project.id)}
                                        className="h-4 w-4 rounded border-gray-300 text-sky-600 focus:ring-sky-500 disabled:opacity-50"
                                        disabled={isOwner}
                                    />
                                    <label htmlFor={`proj-assign-${project.id}`} className={`ml-3 text-sm ${isOwner ? 'text-gray-500' : 'text-gray-700'}`}>{project.name}</label>
                                    {isOwner && <span className="ml-auto text-xs font-semibold text-purple-700">OWNER</span>}
                                </div>
                            );
                        })}
                    </div>
                </div>
                <div className="p-4 bg-slate-50 flex justify-end space-x-3 mt-auto">
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button variant="secondary" onClick={handleSave}>Save Assignments</Button>
                </div>
            </div>
        </div>
    );
};

export default ProjectAssignmentModal;
