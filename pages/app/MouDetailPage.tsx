
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MOU, Project, sanitizeProject, sanitizeMOU, MouActionItem } from '../../components/app/ProjectFormModal';
import { User, useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import Button from '../../components/Button';
import ArrowLeftIcon from '../../components/icons/ArrowLeftIcon';
import ProjectCard from '../../components/app/ProjectCard';
import MouActionItems from '../../components/app/MouActionItems';
import MouActionItemModal from '../../components/app/MouActionItemModal';
import MouNotes from '../../components/app/MouNotes';
import LoadingSpinner from '../../components/app/LoadingSpinner';
import { format } from 'date-fns';

const MouDetailPage: React.FC = () => {
    const { mouId } = useParams<{ mouId: string }>();
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [mou, setMou] = useState<MOU | null>(null);
    const [linkedProjects, setLinkedProjects] = useState<Project[]>([]);
    const [allUsers, setAllUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const [isActionItemModalOpen, setIsActionItemModalOpen] = useState(false);
    const [editingActionItem, setEditingActionItem] = useState<MouActionItem | null>(null);

    const loadData = useCallback(() => {
        if (mouId) {
            const savedMous = localStorage.getItem('opaims-mous');
            const savedProjects = localStorage.getItem('opaims-projects');
            const savedUsers = localStorage.getItem('opaims-users');
            
            if (savedMous) {
                const m = JSON.parse(savedMous).find((m: MOU) => m.id === mouId);
                setMou(m ? sanitizeMOU(m) : null);
            }
            if (savedProjects) {
                const projects: Project[] = JSON.parse(savedProjects).map(sanitizeProject);
                setLinkedProjects(projects.filter(p => p.mouId === mouId));
            }
            if (savedUsers) {
                setAllUsers(JSON.parse(savedUsers));
            }
        }
        setIsLoading(false);
    }, [mouId]);

    useEffect(() => { loadData(); }, [loadData]);
    
    const updateMou = (updatedMou: MOU) => {
        const savedMous = JSON.parse(localStorage.getItem('opaims-mous') || '[]');
        const updatedMous = savedMous.map((m: MOU) => m.id === mouId ? updatedMou : m);
        localStorage.setItem('opaims-mous', JSON.stringify(updatedMous));
        setMou(updatedMou);
    };

    const handleSaveActionItem = (itemData: Omit<MouActionItem, 'id'> | MouActionItem) => {
        if (!mou) return;
        const isEditing = 'id' in itemData;
        const actionItems = isEditing
            ? mou.actionItems.map(i => i.id === itemData.id ? itemData : i)
            : [...mou.actionItems, { ...itemData, id: `act-item-${Date.now()}` }];
        updateMou({ ...mou, actionItems });
        showToast('Action item saved!', 'success');
        setIsActionItemModalOpen(false);
        setEditingActionItem(null);
    };
    
    const handleStatusChange = (itemId: string, newStatus: 'Pending' | 'Completed') => {
        if(!mou) return;
        const actionItems = mou.actionItems.map(i => i.id === itemId ? { ...i, status: newStatus } : i);
        updateMou({ ...mou, actionItems });
    };

    const handleSaveNotes = (notes: string) => {
        if(!mou) return;
        updateMou({ ...mou, notes });
        showToast('Notes saved!', 'success');
    };

    if (isLoading) return <LoadingSpinner text="Loading MOU details..." />;
    if (!mou) return <div className="text-center p-8">MOU not found.</div>;

    return (
        <div className="space-y-6">
             <Button variant="ghost" size="sm" onClick={() => navigate('/app/mou-tracker')} className="text-sky-600 hover:text-sky-800 hover:bg-sky-100">
                <ArrowLeftIcon className="w-4 h-4 mr-2" /> Back to MOU Tracker
            </Button>
            
            <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
                <h1 className="text-3xl font-bold text-gray-800">{mou.title}</h1>
                <p className="text-lg text-gray-600">Partner: <span className="font-semibold">{mou.partnerName}</span></p>
                 <div className="flex items-center space-x-4 text-sm text-gray-500 mt-2">
                    <span>Duration: {format(new Date(mou.startDate), 'PP')} to {format(new Date(mou.endDate), 'PP')}</span>
                    <span>Status: <span className="font-semibold">{mou.status}</span></span>
                    {mou.fundingAmount && <span>Funding: {mou.currency} {mou.fundingAmount.toLocaleString()}</span>}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-700 mb-3">Linked Projects</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {linkedProjects.length > 0 ? linkedProjects.map(p => <ProjectCard key={p.id} project={p} onDelete={() => {}}/>) : <p className="md:col-span-2 text-center py-8 text-gray-500">No projects are linked to this MOU.</p>}
                        </div>
                    </div>
                     <div>
                        <h2 className="text-xl font-semibold text-gray-700 mb-3">Key Deliverables</h2>
                        <div className="space-y-3">
                            {mou.deliverables.map(d => (
                                <div key={d.id} className="p-4 bg-white border rounded-lg shadow-sm">
                                    <h4 className="font-semibold text-gray-800">{d.title}</h4>
                                    <p className="text-sm text-gray-600">{d.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="lg:col-span-1 space-y-6">
                     <MouActionItems mou={mou} allUsers={allUsers} onAdd={() => {setEditingActionItem(null); setIsActionItemModalOpen(true);}} onEdit={(item) => {setEditingActionItem(item); setIsActionItemModalOpen(true);}} onStatusChange={handleStatusChange} />
                     <MouNotes mou={mou} onSave={handleSaveNotes} />
                </div>
            </div>

            {isActionItemModalOpen && (
                <MouActionItemModal isOpen={isActionItemModalOpen} onClose={() => setIsActionItemModalOpen(false)} onSave={handleSaveActionItem} itemData={editingActionItem} users={allUsers} />
            )}
        </div>
    );
};

export default MouDetailPage;
