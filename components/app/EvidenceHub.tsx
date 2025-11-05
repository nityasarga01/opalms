
import React from 'react';
import { Project } from './ProjectFormModal';
import LinkIcon from '../icons/LinkIcon';
import ImageIcon from '../icons/ImageIcon';
import DocumentIcon from '../icons/DocumentIcon';
import DocumentArrowUpIcon from '../icons/DocumentArrowUpIcon';

interface EvidenceHubProps {
  project: Project;
}

const getIconForType = (url: string) => {
    if(!url) return <LinkIcon className="w-6 h-6 text-gray-600" />;
    if (/\.(jpg|jpeg|png|gif|svg|webp)$/i.test(url)) return <ImageIcon className="w-6 h-6 text-purple-600" />;
    if (/\.(pdf|doc|docx|xls|xlsx|ppt|pptx)$/i.test(url)) return <DocumentIcon className="w-6 h-6 text-blue-600" />;
    return <LinkIcon className="w-6 h-6 text-green-600" />;
};


const EvidenceHub: React.FC<EvidenceHubProps> = ({ project }) => {
  const allEvidenceUrls = new Set<string>();

  project.tasks.forEach(task => {
    task.evidenceIds?.forEach(url => allEvidenceUrls.add(url));
  });

  project.expenses.forEach(expense => {
    if (expense.receiptUrl) {
      allEvidenceUrls.add(expense.receiptUrl);
    }
  });

  const evidenceList = Array.from(allEvidenceUrls);
  
  if (evidenceList.length === 0) {
    return (
        <div className="text-center p-8 bg-white rounded-lg shadow-sm border border-slate-200">
            <DocumentArrowUpIcon className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold text-gray-700">No Evidence Found</h3>
            <p className="text-sm text-gray-500">Link evidence to tasks or log expenses with receipts to see it here.</p>
        </div>
    );
  }

  return (
    <div className="bg-white p-5 rounded-lg shadow-sm border border-slate-200">
        <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2 flex items-center">
            <DocumentArrowUpIcon className="w-5 h-5 mr-2" /> Evidence Hub
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto pr-2">
            {evidenceList.map((url, index) => (
                <a 
                    key={index}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border border-slate-200 rounded-lg p-3 bg-slate-50 hover:shadow-md hover:border-sky-300 transition-all flex items-start space-x-3"
                >
                    <div className="flex-shrink-0 mt-1">{getIconForType(url)}</div>
                    <div className="flex-grow min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate" title={url}>
                            {url.substring(url.lastIndexOf('/') + 1) || 'Linked Evidence'}
                        </p>
                        <p className="text-xs text-sky-600 hover:underline truncate" title={url}>
                            {url}
                        </p>
                    </div>
                </a>
            ))}
        </div>
    </div>
  );
};

export default EvidenceHub;
