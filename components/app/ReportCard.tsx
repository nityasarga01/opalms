
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SavedReport } from '../../pages/app/ReportsPage';
import { format } from 'date-fns';
import Button from '../Button';
import EditIcon from '../icons/EditIcon';
import TrashIcon from '../icons/TrashIcon';
import ArrowUpRightIcon from '../icons/ArrowUpRightIcon';

interface ReportCardProps {
    report: SavedReport;
    onEdit: () => void;
    onDelete: () => void;
}

const createSnippet = (markdown: string, length = 100) => {
    if (!markdown) return 'No content available.';
    const text = markdown
        .replace(/#+\s/g, '')
        .replace(/(\*|_|`)/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    if (text.length <= length) return text;
    return text.substring(0, length) + '...';
};


const ReportCard: React.FC<ReportCardProps> = ({ report, onEdit, onDelete }) => {
    const navigate = useNavigate();
    const showImpactLink = report.type === 'Impact Assessment' && report.projectIds.length === 1;

    return (
        <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 flex flex-col border border-slate-200">
            <div className="p-4 border-b border-slate-200">
                <div className="flex justify-between items-start">
                    <h3 className="font-bold text-sky-700 truncate pr-4">{report.title}</h3>
                    <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-700 rounded-full flex-shrink-0">{report.type}</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">Generated: {format(new Date(report.generatedAt), 'PP')}</p>
            </div>
            
            <div className="p-4 flex-grow">
                <p className="text-sm text-gray-600 line-clamp-3 h-[60px]">
                    {createSnippet(report.content)}
                </p>
                {report.projectNames.length > 0 && (
                    <p className="text-xs text-gray-500 mt-3 truncate">
                        <strong>Projects:</strong> {report.projectNames.join(', ')}
                    </p>
                )}
            </div>

            <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex justify-end items-center space-x-2">
                 {showImpactLink && (
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => navigate(`/app/projects/${report.projectIds[0]}/impact`)}
                        className="text-green-600 border-green-400 hover:bg-green-50"
                        leftIcon={<ArrowUpRightIcon className="w-4 h-4" />}
                    >
                        Impact
                    </Button>
                )}
                <Button variant="ghost" size="sm" onClick={onEdit} leftIcon={<EditIcon className="w-4 h-4"/>}>
                    View/Edit
                </Button>
                <Button variant="ghost" size="sm" onClick={onDelete} className="text-red-500 hover:bg-red-100" leftIcon={<TrashIcon className="w-4 h-4"/>}>
                    Delete
                </Button>
            </div>
        </div>
    );
};

export default ReportCard;
