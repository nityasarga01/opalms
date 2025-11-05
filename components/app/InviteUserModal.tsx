import React, { useState } from 'react';
import { UserRole } from '../../contexts/AuthContext';
import Button from '../Button';
import CloseIcon from '../icons/CloseIcon';
import MultiSelectCheckboxList from './MultiSelectCheckboxList';
import { Project } from './ProjectFormModal';

interface InviteUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInvite: (email: string, role: UserRole, projectIds: string[]) => void;
  allProjects: Project[];
}

const InviteUserModal: React.FC<InviteUserModalProps> = ({ isOpen, onClose, onInvite, allProjects }) => {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('team_member');
  const [assignedProjectIds, setAssignedProjectIds] = useState<string[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      alert("Email address is required.");
      return;
    }
    onInvite(email, role, assignedProjectIds);
  };

  if (!isOpen) return null;

  const projectItems = allProjects.map(p => ({ id: p.id, name: p.name }));

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg">
        <div className="flex justify-between items-center p-4 sm:p-6 border-b border-slate-200">
          <h2 className="text-xl font-bold text-gray-800">Invite New Team Member</h2>
          <button onClick={onClose} className="p-1 rounded-md hover:bg-slate-200 transition-colors">
            <CloseIcon className="w-6 h-6 text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit} id="invite-user-form" className="p-6 space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              placeholder="e.g., new.member@example.com"
              className="w-full p-2.5 border border-gray-300 rounded-md focus:ring-1 focus:ring-sky-500 sm:text-sm"
            />
             <p className="text-xs text-gray-500 mt-1">The new member will receive an email to set up their account.</p>
          </div>
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
              Assign Role <span className="text-red-500">*</span>
            </label>
            <select
              id="role"
              value={role}
              onChange={e => setRole(e.target.value as UserRole)}
              required
              className="w-full p-2.5 border border-gray-300 rounded-md focus:ring-1 focus:ring-sky-500 bg-white sm:text-sm"
            >
              <option value="team_member">Team Member</option>
              <option value="project_manager">Project Manager</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Assign to Projects (Optional)
            </label>
            <MultiSelectCheckboxList
              items={projectItems}
              selectedIds={assignedProjectIds}
              onSelectionChange={setAssignedProjectIds}
              placeholder="Select projects..."
            />
          </div>
        </form>
        <div className="p-4 bg-slate-50 flex justify-end space-x-3">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="secondary" form="invite-user-form">Send Invitation</Button>
        </div>
      </div>
    </div>
  );
};

export default InviteUserModal;