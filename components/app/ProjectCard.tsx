import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Project } from './ProjectFormModal'; 
import KpiProgressIcon from '../icons/KpiProgressIcon';
import BudgetIcon from '../icons/BudgetIcon';
import ChatBubbleLeftRightIcon from '../icons/ChatBubbleLeftRightIcon';
import ArrowUpRightIcon from '../icons/ArrowUpRightIcon';
import Button from '../Button';
import TrashIcon from '../icons/TrashIcon';
import MoreVertIcon from '../icons/MoreVertIcon';
import HandshakeIcon from '../icons/HandshakeIcon';
import { useAuth } from '../../contexts/AuthContext';
import { PERMISSIONS } from '../../services/permissionService';
import Avatar from './Avatar';

const CalendarIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0h18" />
  </svg>
);


interface ProjectCardProps {
  project: Project;
  onDelete: (projectId: string) => void;
}

const getStatusChipClass = (status: 'Ongoing' | 'Completed' | 'Planning') => {
  switch (status) {
    case 'Ongoing':
      return 'bg-green-100 text-green-800';
    case 'Completed':
      return 'bg-blue-100 text-blue-800';
    case 'Planning':
      return 'bg-yellow-100 text-yellow-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const ProjectCard: React.FC<ProjectCardProps> = ({ project, onDelete }) => {
  const navigate = useNavigate();
  const { can } = useAuth();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const { id, name, description, startDate, endDate, status, kpis, budget, testimonials, mouId, categories, fundingPartner } = project;

  const kpiCount = kpis?.filter(k => k.name).length || 0;
  const testimonialCount = testimonials?.length || 0;
  const canDelete = can(PERMISSIONS.PROJECT_DELETE, project);

  const handleViewDetails = () => {
    navigate(`/app/projects/${id}`);
  };
  
  const handleNavigateToImpact = () => {
    navigate(`/app/projects/${id}/impact`);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click
    onDelete(id); // The check is now in the parent component `MyProjectsPage`
    setMenuOpen(false);
  }

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 flex flex-col border border-transparent hover:border-sky-300 relative">
      
      <div className="absolute top-2 right-2 z-10">
          <button onClick={() => setMenuOpen(!menuOpen)} className="p-2 rounded-full hover:bg-slate-100">
              <MoreVertIcon className="w-5 h-5 text-gray-500" />
          </button>
          {menuOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white rounded-md shadow-lg py-1">
                  {canDelete && (
                    <button onClick={handleDelete} className="w-full text-left flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                        <TrashIcon className="w-4 h-4 mr-2"/> Delete Project
                    </button>
                  )}
                  {!canDelete && <span className="block px-4 py-2 text-sm text-gray-400">No actions</span>}
              </div>
          )}
      </div>

      <div className="p-5 flex-grow">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold text-sky-700 pr-8 line-clamp-2">{name}</h3>
          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusChipClass(status)} flex-shrink-0 mt-1`}>
            {status}
          </span>
        </div>
        {categories && categories.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
                {categories.slice(0, 3).map(cat => (
                    <span key={cat} className="px-2 py-0.5 text-xs font-medium bg-slate-100 text-slate-700 rounded-full">{cat}</span>
                ))}
            </div>
        )}
        <p className="text-sm text-gray-600 mb-4 h-16 line-clamp-3">{description || 'No description provided.'}</p>
        
        {fundingPartner?.name && (
            <div className="mb-4 pt-3 border-t border-slate-100 flex items-center space-x-2 text-sm text-gray-700">
                <HandshakeIcon className="h-5 w-5 text-gray-400 flex-shrink-0" />
                <span className="text-xs">Funded by</span>
                <Avatar name={fundingPartner.name} imageUrl={fundingPartner.logoUrl} className="w-5 h-5"/>
                <span className="font-semibold truncate">{fundingPartner.name}</span>
            </div>
        )}
        
        <div className="space-y-2 text-sm text-gray-700">
           <div className="flex items-center">
            <CalendarIcon className="h-5 w-5 mr-2 text-gray-400 flex-shrink-0" />
            <span>{startDate ? new Date(startDate).toLocaleDateString() : 'N/A'} - {endDate ? new Date(endDate).toLocaleDateString() : 'N/A'}</span>
          </div>
          {budget?.amount && (
            <div className="flex items-center">
                <BudgetIcon className="h-5 w-5 mr-2 text-gray-400 flex-shrink-0" />
                <span>{budget.currency} {budget.amount.toLocaleString()}</span>
                {mouId && <span title="Linked to an MOU"><HandshakeIcon className="h-4 w-4 ml-2 text-gray-400" /></span>}
            </div>
          )}
           <div className="flex items-center">
             <KpiProgressIcon className="h-5 w-5 mr-2 text-gray-400 flex-shrink-0" />
            <span>{kpiCount} KPI{kpiCount !== 1 ? 's' : ''} defined</span>
          </div>
          <div className="flex items-center">
             <ChatBubbleLeftRightIcon className="h-5 w-5 mr-2 text-gray-400 flex-shrink-0" />
             <span>{testimonialCount} Testimonial{testimonialCount !== 1 ? 's' : ''}</span>
          </div>
        </div>
      </div>
      <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 rounded-b-lg mt-auto flex items-center justify-between">
         <Button variant="ghost" size="sm" onClick={handleViewDetails} className="text-sky-600 hover:bg-sky-100">View Details</Button>
         <Button variant="outline" size="sm" onClick={handleNavigateToImpact} className="text-green-600 border-green-400 hover:bg-green-50" rightIcon={<ArrowUpRightIcon className="w-4 h-4" />}>
            Impact
         </Button>
      </div>
    </div>
  );
};

export default ProjectCard;