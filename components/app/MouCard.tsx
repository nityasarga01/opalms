
import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { MOU, Project } from './ProjectFormModal';
import Button from '../Button';
import EditIcon from '../icons/EditIcon';
import TrashIcon from '../icons/TrashIcon';
import MoreVertIcon from '../icons/MoreVertIcon';
import FolderOpenIcon from '../icons/FolderOpenIcon';
import FinancialsIcon from '../icons/FinancialsIcon';
import { format } from 'date-fns';

const getStatusChipClass = (status: 'Active' | 'Completed' | 'Expired') => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Completed': return 'bg-blue-100 text-blue-800';
      case 'Expired': return 'bg-gray-100 text-gray-800';
    }
};

const calculateProjectProgress = (project: Project): number => {
    const totalTasks = project.tasks.length;
    if (totalTasks === 0) return 0;
    const completedTasks = project.tasks.filter(t => t.status === 'Done').length;
    return (completedTasks / totalTasks) * 100;
};

interface MouCardProps {
    mou: MOU;
    allProjects: Project[];
    onEdit: (mou: MOU) => void;
    onDelete: (mouId: string) => void;
}

const MouCard: React.FC<MouCardProps> = ({ mou, allProjects, onEdit, onDelete }) => {
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = React.useState(false);

    const { overallProgress, linkedProjects, totalFunding } = useMemo(() => {
        const projects = allProjects.filter(p => p.mouId === mou.id);
        const funding = mou.fundingAmount || 0;
        
        if (projects.length === 0) return { overallProgress: 0, linkedProjects: [], totalFunding: funding };
        
        const totalProgress = projects.reduce((sum, p) => sum + calculateProjectProgress(p), 0);
        const avgProgress = totalProgress / projects.length;
        
        return { overallProgress: isNaN(avgProgress) ? 0 : avgProgress, linkedProjects: projects, totalFunding: funding };
    }, [mou, allProjects]);
    
    const currency = mou.currency || 'USD';
    const symbol = currency === 'INR' ? '₹' : '$';

    const handleCardClick = () => {
        navigate(`/app/mou-tracker/${mou.id}`);
    };
    
    const handleMenuAction = (e: React.MouseEvent, action: () => void) => {
        e.stopPropagation();
        action();
        setMenuOpen(false);
    }

    return (
        <div onClick={handleCardClick} className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 flex flex-col border border-slate-200 hover:border-sky-300 relative cursor-pointer">
            <div className="absolute top-2 right-2 z-10">
                <button onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); }} className="p-2 rounded-full hover:bg-slate-100">
                    <MoreVertIcon className="w-5 h-5 text-gray-500" />
                </button>
                {menuOpen && (
                    <div className="absolute right-0 mt-2 w-36 bg-white rounded-md shadow-lg py-1 ring-1 ring-black ring-opacity-5">
                        <button onClick={(e) => handleMenuAction(e, () => onEdit(mou))} className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-slate-100"><EditIcon className="w-4 h-4 mr-2"/> Edit</button>
                        <button onClick={(e) => handleMenuAction(e, () => onDelete(mou.id))} className="w-full text-left flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50"><TrashIcon className="w-4 h-4 mr-2"/> Delete</button>
                    </div>
                )}
            </div>

            <div className="p-5 flex-grow">
                <span className={`px-2 py-0.5 text-xs font-semibold rounded-full mb-2 inline-block ${getStatusChipClass(mou.status)}`}>{mou.status}</span>
                <h3 className="text-lg font-bold text-sky-700 pr-8 line-clamp-2">{mou.title}</h3>
                <p className="text-sm text-gray-600 mb-4">{mou.partnerName}</p>
                
                <div className="space-y-3 text-sm text-gray-700 mb-4">
                    <div className="flex items-center">
                        <FinancialsIcon className="h-5 w-5 mr-2 text-gray-400" />
                        <span>Total Pledged: {symbol}{totalFunding.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center">
                        <FolderOpenIcon className="h-5 w-5 mr-2 text-gray-400" />
                        <span>{linkedProjects.length} Project{linkedProjects.length !== 1 ? 's' : ''} Linked</span>
                    </div>
                </div>

                <div>
                    <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-gray-600">Overall Progress</span>
                        <span className="font-semibold text-gray-800">{overallProgress.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2.5">
                        <div className="bg-sky-600 h-2.5 rounded-full" style={{ width: `${overallProgress}%` }}></div>
                    </div>
                </div>
            </div>

            <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 rounded-b-lg mt-auto text-sm text-gray-500">
                Ends: {format(new Date(mou.endDate), 'PPP')}
            </div>
        </div>
    );
};

export default MouCard;
