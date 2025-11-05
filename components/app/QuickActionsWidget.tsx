
import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../Button';
import FolderPlusIcon from '../icons/FolderPlusIcon';
import ClipboardPlusIcon from '../icons/ClipboardPlusIcon';
import CalendarPlusIcon from '../icons/CalendarPlusIcon';
import BookOpenIcon from '../icons/BookOpenIcon';

type TeamHubView = 'dashboard' | 'board' | 'events' | 'directory' | 'meetings' | 'knowledge';

interface QuickActionsWidgetProps {
    setActiveView: (view: TeamHubView) => void;
}

const QuickActionsWidget: React.FC<QuickActionsWidgetProps> = ({ setActiveView }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white p-3 rounded-lg shadow-sm border border-slate-200">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" size="md" onClick={() => navigate('/app/projects')}>
            <FolderPlusIcon className="w-5 h-5 mr-1.5" />
            New Project
        </Button>
        <Button variant="secondary" size="md" onClick={() => setActiveView('board')}>
            <ClipboardPlusIcon className="w-5 h-5 mr-1.5" />
            Task Board
        </Button>
        <Button variant="secondary" size="md" onClick={() => setActiveView('events')}>
            <CalendarPlusIcon className="w-5 h-5 mr-1.5" />
            Events
        </Button>
         <Button variant="secondary" size="md" onClick={() => setActiveView('knowledge')}>
            <BookOpenIcon className="w-5 h-5 mr-1.5" />
            Knowledge Base
        </Button>
      </div>
    </div>
  );
};

export default QuickActionsWidget;
