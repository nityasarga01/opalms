import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../../contexts/AuthContext';
import Button from '../Button';
import CloseIcon from '../icons/CloseIcon';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';

interface EditUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (user: User) => void;
  userData: User | null;
}

const EditUserModal: React.FC<EditUserModalProps> = ({ isOpen, onClose, onSave, userData }) => {
  const { user: currentUser, can, PERMISSIONS } = useAuth();
  const { showToast } = useToast();
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('team_member');
  const [status, setStatus] = useState<'active' | 'invited' | 'deactivated'>('active');
  
  // Super Admin fields
  const [organizationName, setOrganizationName] = useState('');
  const [allOrganizations, setAllOrganizations] = useState<string[]>([]);

  useEffect(() => {
    if (userData) {
      setFullName(userData.fullName);
      setRole(userData.role);
      setStatus(userData.status || 'active');
      setOrganizationName(userData.organizationName);

      if (currentUser?.role === 'super_admin') {
        const allUsers: User[] = JSON.parse(localStorage.getItem('opaims-users') || '[]');
        const orgs = [...new Set(allUsers.map(u => u.organizationName))];
        setAllOrganizations(orgs);
      }
    }
  }, [userData, currentUser, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !userData) {
      alert("Full name is required.");
      return;
    }
    const updatedUser: User = {
      ...userData,
      fullName,
      role,
      status,
      organizationName,
    };
    onSave(updatedUser);
  };

  const handleResetPassword = () => {
    if(!userData) return;
    showToast(`A password reset link has been sent to ${userData.email}. (Mock Action)`, 'success');
  }

  if (!isOpen || !userData) return null;
  
  const canAssignSuperAdmin = currentUser?.role === 'super_admin';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg">
        <div className="flex justify-between items-center p-4 sm:p-6 border-b border-slate-200">
          <h2 className="text-xl font-bold text-gray-800">Edit User Details</h2>
          <button onClick={onClose} className="p-1 rounded-md hover:bg-slate-200 transition-colors">
            <CloseIcon className="w-6 h-6 text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit} id="edit-user-form" className="p-6 space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email Address (Cannot be changed)
            </label>
            <input id="email" type="email" value={userData.email} disabled className="w-full p-2.5 border border-gray-300 rounded-md bg-gray-100 sm:text-sm"/>
          </div>
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input id="fullName" type="text" value={fullName} onChange={e => setFullName(e.target.value)} required className="w-full p-2.5 border border-gray-300 rounded-md focus:ring-1 focus:ring-sky-500 sm:text-sm"/>
          </div>
          
          {currentUser?.role === 'super_admin' ? (
            <div>
              <label htmlFor="organizationName" className="block text-sm font-medium text-gray-700 mb-1">
                Organization
              </label>
              <select id="organizationName" value={organizationName} onChange={e => setOrganizationName(e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-md focus:ring-1 focus:ring-sky-500 bg-white sm:text-sm">
                {allOrganizations.map(org => <option key={org} value={org}>{org}</option>)}
              </select>
            </div>
          ) : (
            <div>
              <label htmlFor="organizationName-display" className="block text-sm font-medium text-gray-700 mb-1">
                Organization
              </label>
              <input 
                id="organizationName-display" 
                type="text" 
                value={organizationName} 
                disabled 
                className="w-full p-2.5 border border-gray-300 rounded-md bg-gray-100 sm:text-sm"
              />
            </div>
          )}

          <div>
            <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
              Assign Role <span className="text-red-500">*</span>
            </label>
            <select id="role" value={role} onChange={e => setRole(e.target.value as UserRole)} required disabled={!can(PERMISSIONS.USER_EDIT_ROLE, userData)} className="w-full p-2.5 border border-gray-300 rounded-md focus:ring-1 focus:ring-sky-500 bg-white sm:text-sm disabled:bg-gray-100">
              {canAssignSuperAdmin && <option value="super_admin">Super Admin</option>}
              <option value="ngo_admin">Organization Admin</option>
              <option value="project_manager">Project Manager</option>
              <option value="team_member">Team Member</option>
            </select>
          </div>
           <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
              Account Status
            </label>
            <select id="status" value={status} onChange={e => setStatus(e.target.value as any)} className="w-full p-2.5 border border-gray-300 rounded-md focus:ring-1 focus:ring-sky-500 bg-white sm:text-sm">
              <option value="active">Active</option>
              <option value="invited">Invited</option>
              <option value="deactivated">Deactivated</option>
            </select>
          </div>
        </form>
        <div className="p-4 bg-slate-50 flex justify-between items-center">
          {currentUser?.role === 'super_admin' ? (
              <Button variant="outline" onClick={handleResetPassword}>Reset Password</Button>
          ) : (
            <div></div> // Placeholder to keep layout consistent
          )}
          <div className="flex space-x-3">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="secondary" form="edit-user-form">Save Changes</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditUserModal;