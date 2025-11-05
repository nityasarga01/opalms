import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import DonutChart from '../../components/app/DonutChart';
import { User, useAuth } from '../../contexts/AuthContext';
import { Project } from '../../components/app/ProjectFormModal';
import Button from '../../components/Button';
import { formatDistanceToNow } from 'date-fns';
import Avatar from '../../components/app/Avatar';
import { useToast } from '../../contexts/ToastContext';
import UsersIcon from '../../components/icons/UsersIcon';
import { apiClient } from '../../utils/apiClient';
import LoadingSpinner from '../../components/app/LoadingSpinner';

const StatCard: React.FC<{title: string, value: string | number, description?: string}> = ({title, value, description}) => (
    <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
        <h2 className="text-sm font-semibold text-gray-500 uppercase">{title}</h2>
        <p className="text-3xl font-bold text-sky-600">{value}</p>
        {description && <p className="text-xs text-gray-500">{description}</p>}
    </div>
);

interface OrganizationSummary {
    name: string;
    status: 'pending' | 'approved' | 'suspended';
    userCount: number;
    adminEmail: string;
}

const SuperAdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [allProjects, setAllProjects] = useState<Project[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [organizations, setOrganizations] = useState<OrganizationSummary[]>([]);

  const loadData = useCallback(async () => {
    try {
        const [usersRes, projectsRes, logsRes] = await Promise.all([
            apiClient('/admin/users'),
            apiClient('/projects'),
            apiClient('/admin/auditlog'),
        ]);

        const users: User[] = usersRes.data;
        const projects: Project[] = projectsRes.data;

        setAllUsers(users);
        setAllProjects(projects);
        setLogs(logsRes.data);

        const orgMap: { [key: string]: OrganizationSummary } = {};
        users.forEach(user => {
            if (user.organizationName === 'OPAIMS Platform') return;
            if (!orgMap[user.organizationName]) {
                orgMap[user.organizationName] = { name: user.organizationName, status: user.organizationStatus || 'pending', userCount: 0, adminEmail: '' };
            }
            orgMap[user.organizationName].userCount++;
            if (user.role === 'ngo_admin') {
                orgMap[user.organizationName].adminEmail = user.email;
                orgMap[user.organizationName].status = user.organizationStatus || 'pending';
            }
        });
        setOrganizations(Object.values(orgMap));
    } catch (error) {
        showToast(error instanceof Error ? error.message : "Failed to load dashboard data.", 'error');
    } finally {
        setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
      loadData();
  }, [loadData]);

  const platformOverview = useMemo(() => {
    const totalOrganizations = organizations.length;
    const approvedOrganizations = organizations.filter(o => o.status === 'approved').length;
    const pendingOrganizations = organizations.filter(o => o.status === 'pending').length;
    
    return {
        totalOrganizations,
        approvedOrganizations,
        pendingOrganizations,
        totalUsers: allUsers.filter(u => u.role !== 'super_admin').length,
        totalProjects: allProjects.length,
    }
  }, [organizations, allUsers, allProjects]);
  
  const orgStatusData = useMemo(() => {
    const data: { [key: string]: number } = { 'Approved': 0, 'Pending': 0, 'Suspended': 0 };
    organizations.forEach(org => {
        if (org.status === 'approved') data['Approved']++;
        else if (org.status === 'pending') data['Pending']++;
        else if (org.status === 'suspended') data['Suspended']++;
    });
    return data;
  }, [organizations]);

  const pendingOrgs = useMemo(() => {
      return organizations.filter(org => org.status === 'pending').slice(0, 5);
  }, [organizations]);

  const handleApprove = async (orgName: string) => {
    if(!currentUser) return;
    try {
        await apiClient(`/admin/organizations/${orgName}/status`, {
            method: 'PUT',
            body: { status: 'approved' }
        });
        showToast(`Organization "${orgName}" has been approved.`, 'success');
        loadData(); // Refresh data
    } catch (error) {
        showToast(error instanceof Error ? error.message : "Failed to approve organization.", 'error');
    }
  };
  
  if (isLoading) {
    return <LoadingSpinner text="Loading Platform Command Center..." />
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Platform Command Center</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="Total Organizations" value={platformOverview.totalOrganizations} description={`Approved: ${platformOverview.approvedOrganizations}, Pending: ${platformOverview.pendingOrganizations}`} />
        <StatCard title="Total Users" value={platformOverview.totalUsers} />
        <StatCard title="Total Projects" value={platformOverview.totalProjects} />
        <StatCard title="Revenue (Mock)" value="$0" description="Connect payment gateway" />
      </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow">
                 <h2 className="text-xl font-semibold text-gray-700 mb-4">Organizations Awaiting Approval</h2>
                 {pendingOrgs.length > 0 ? (
                    <ul className="space-y-3">
                        {pendingOrgs.map(org => (
                            <li key={org.name} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg hover:bg-slate-100">
                                <div className="flex items-center space-x-3">
                                    <Avatar name={org.name} className="w-10 h-10 text-lg"/>
                                    <div>
                                        <p className="font-semibold text-gray-800">{org.name}</p>
                                        <p className="text-xs text-gray-500 flex items-center"><UsersIcon className="w-3 h-3 mr-1"/>{org.userCount} User(s)</p>
                                    </div>
                                </div>
                                <Button size="sm" variant="secondary" onClick={() => handleApprove(org.name)}>Approve</Button>
                            </li>
                        ))}
                    </ul>
                 ) : (
                    <p className="text-center text-gray-500 py-8">No organizations are currently pending approval.</p>
                 )}
                 <div className="text-center mt-4">
                    <Button variant="outline" size="sm" onClick={() => navigate('/app/organization-management')}>Manage All Organizations</Button>
                </div>
            </div>
             <div className="lg:col-span-1">
                <DonutChart title="Organizations by Status" data={orgStatusData} />
            </div>
             <div className="lg:col-span-3 bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-semibold text-gray-700 mb-4">Recent Platform Activity</h2>
                <ul className="space-y-3 max-h-60 overflow-y-auto">
                    {logs.slice(0, 10).map(log => (
                        <li key={log.id} className="text-sm text-gray-600 flex items-center space-x-2">
                            <Avatar name={log.actor.fullName} imageUrl={log.actor.avatarUrl} className="w-6 h-6 flex-shrink-0"/>
                            <span><strong>{log.actor.fullName}</strong> {log.details.toLowerCase()}</span>
                            <span className="text-xs text-gray-400 flex-shrink-0 ml-auto">{formatDistanceToNow(new Date(log.timestamp), {addSuffix: true})}</span>
                        </li>
                    ))}
                </ul>
                <div className="text-center mt-4">
                    <Button variant="outline" size="sm" onClick={() => navigate('/app/audit-log')}>View Full Audit Log</Button>
                </div>
            </div>
       </div>
    </div>
  );
};

export default SuperAdminDashboard;