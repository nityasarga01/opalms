import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { User, UserRole, useAuth } from '../../contexts/AuthContext';
import { Project, sanitizeProject } from '../../components/app/ProjectFormModal';
import { useToast } from '../../contexts/ToastContext';
import Button from '../../components/Button';
import PlusIcon from '../../components/icons/PlusIcon';
import InviteUserModal from '../../components/app/InviteUserModal';
import EditUserModal from '../../components/app/EditUserModal';
import Avatar from '../../components/app/Avatar';
import ProjectAssignmentModal from '../../components/app/ProjectAssignmentModal';
import SendInvitationEmailModal from '../../components/app/SendInvitationEmailModal';
import { apiClient } from '../../utils/apiClient';
import LoadingSpinner from '../../components/app/LoadingSpinner';

const RoleBadge: React.FC<{ role: UserRole }> = ({ role }) => {
    const styles: Record<UserRole, string> = {
        super_admin: 'bg-red-100 text-red-800',
        ngo_admin: 'bg-sky-100 text-sky-800',
        project_manager: 'bg-purple-100 text-purple-800',
        team_member: 'bg-green-100 text-green-800',
    };
    const roleName = (role || 'team_member').replace('_', ' ');
    return <span className={`px-2 py-0.5 text-xs font-semibold rounded-full capitalize ${styles[role]}`}>{roleName}</span>;
};

const UserManagementPage: React.FC = () => {
    const { user: currentUser } = useAuth();
    const { showToast } = useToast();
    const [users, setUsers] = useState<User[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isAssignmentModalOpen, setIsAssignmentModalOpen] = useState(false);
    const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [invitationDetails, setInvitationDetails] = useState<{ email: string, link: string } | null>(null);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [{ data: usersData }, { data: projectsData }] = await Promise.all([
                apiClient('/admin/users'),
                apiClient('/projects')
            ]);
            setUsers(usersData.map((u: any) => ({ ...u, id: u._id })));
            setProjects(projectsData.map(sanitizeProject));
        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Failed to load user data.', 'error');
        } finally {
            setIsLoading(false);
        }
    }, [showToast]);

    useEffect(() => { loadData(); }, [loadData]);
    
    const handleInvite = (email: string, role: UserRole, projectIds: string[]) => {
        // This flow is now mostly handled by the backend during registration.
        // We'll keep the email modal part for showing the link.
        const mockToken = btoa(JSON.stringify({ email: email, exp: Date.now() + 86400000*7 }));
        const invitationLink = `${window.location.origin}${window.location.pathname}#/accept-invitation?token=${mockToken}`;
        
        setInvitationDetails({ email, link: invitationLink });
        setIsEmailModalOpen(true);
        setIsInviteModalOpen(false);
        showToast("Please ask the user to register with this email. Once they register, their account will appear here for approval.", 'info', 10000);
    };
    
    const handleSendEmail = () => {
        showToast(`Invitation email sent to ${invitationDetails?.email}! (This is a mock action)`, 'success');
        setIsEmailModalOpen(false);
        setInvitationDetails(null);
    };

    const handleSaveUser = (updatedUser: User) => {
        const updatedUsers = users.map(u => u.id === updatedUser.id ? updatedUser : u);
        setUsers(updatedUsers);
        localStorage.setItem('opaims-users', JSON.stringify(updatedUsers));
        showToast('User updated successfully!', 'success');
        setIsEditModalOpen(false);
    };

    const handleApproveUser = async (userToApprove: User) => {
        try {
            const { data: updatedUser } = await apiClient(`/admin/users/${userToApprove.id}/status`, {
                method: 'PUT',
                body: { status: 'active' }
            });
            
            const finalUser = { ...updatedUser, id: updatedUser._id };
            setUsers(prevUsers => prevUsers.map(u => u.id === finalUser.id ? finalUser : u));
            showToast(`User ${finalUser.fullName} has been approved and is now active.`, 'success');
        } catch (error) {
            showToast(error instanceof Error ? error.message : "Failed to approve user.", 'error');
        }
    };

    const handleSaveAssignments = (userId: string, assignedProjectIds: string[]) => {
        // This logic is complex to handle via frontend state and should be a backend operation.
        // For now, we'll keep the localStorage update for demo purposes.
        const updatedProjects = projects.map(p => {
            const isOwner = p.ownerId === userId;
            if (isOwner) return p;

            const wasMember = (p.teamMemberIds || []).includes(userId);
            const shouldBeMember = assignedProjectIds.includes(p.id);

            if (wasMember && !shouldBeMember) {
                return { ...p, teamMemberIds: (p.teamMemberIds || []).filter(id => id !== userId) };
            }
            if (!wasMember && shouldBeMember) {
                return { ...p, teamMemberIds: [...(p.teamMemberIds || []), userId] };
            }
            return p;
        });
        setProjects(updatedProjects);
        localStorage.setItem('opaims-projects', JSON.stringify(updatedProjects));
        showToast('Project assignments updated!', 'success');
        setIsAssignmentModalOpen(false);
    };
    
    if (isLoading) {
        return <LoadingSpinner text="Loading users..." />
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">User Management</h1>
                <Button variant="secondary" onClick={() => setIsInviteModalOpen(true)} leftIcon={<PlusIcon className="w-5 h-5"/>}>Invite User</Button>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                             <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                         <tbody className="bg-white divide-y divide-gray-200">
                            {users.map(user => (
                                <tr key={user.id}>
                                    <td className="px-6 py-4"><div className="flex items-center"><Avatar name={user.fullName} imageUrl={user.avatarUrl} className="w-10 h-10 mr-4"/><div className="text-sm font-medium text-gray-900">{user.fullName}</div></div></td>
                                    <td className="px-6 py-4"><RoleBadge role={user.role} /></td>
                                    <td className="px-6 py-4"><span className={`capitalize px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.status === 'active' ? 'bg-green-100 text-green-800' : (user.status === 'invited' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800')}`}>{user.status}</span></td>
                                    <td className="px-6 py-4 text-right text-sm font-medium space-x-2">
                                        {currentUser?.role === 'ngo_admin' && user.status === 'invited' && (
                                            <Button variant="secondary" size="sm" onClick={() => handleApproveUser(user)}>Approve</Button>
                                        )}
                                        <Button variant="outline" size="sm" onClick={() => { setSelectedUser(user); setIsAssignmentModalOpen(true); }}>Assign Projects</Button>
                                        <Button variant="outline" size="sm" onClick={() => { setSelectedUser(user); setIsEditModalOpen(true); }}>Edit</Button>
                                    </td>
                                </tr>
                            ))}
                             {users.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="text-center py-10 text-gray-500">
                                        No users found in this organization.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {isInviteModalOpen && <InviteUserModal isOpen={isInviteModalOpen} onClose={() => setIsInviteModalOpen(false)} onInvite={handleInvite} allProjects={projects} />}
            {isEditModalOpen && <EditUserModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} onSave={handleSaveUser} userData={selectedUser} />}
            {isAssignmentModalOpen && selectedUser && <ProjectAssignmentModal isOpen={isAssignmentModalOpen} onClose={() => setIsAssignmentModalOpen(false)} user={selectedUser} allProjects={projects} onSave={handleSaveAssignments} />}
            {isEmailModalOpen && invitationDetails && (
                <SendInvitationEmailModal 
                    isOpen={isEmailModalOpen} 
                    onClose={() => setIsEmailModalOpen(false)} 
                    onSend={handleSendEmail} 
                    emailContent={{
                        to: invitationDetails.email,
                        from: `no-reply@opaims.com`,
                        subject: `You're invited to join OPAIMS!`,
                        body: `Hello,\n\nYou have been invited to join ${currentUser?.organizationName} on OPAIMS.\n\nPlease click the link below to accept your invitation and set up your account:\n\n${invitationDetails.link}\n\nThis link will expire in 7 days.\n\nThanks,\nThe OPAIMS Team`,
                    }}
                />
            )}
        </div>
    );
};

export default UserManagementPage;