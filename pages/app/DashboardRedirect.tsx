
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/app/LoadingSpinner';

const DashboardRedirect: React.FC = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return <div className="flex h-screen items-center justify-center"><LoadingSpinner /></div>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    switch (user.role) {
        case 'super_admin':
            return <Navigate to="/app/super-admin-dashboard" replace />;
        case 'ngo_admin':
            return <Navigate to="/app/organization-dashboard" replace />;
        case 'project_manager':
            return <Navigate to="/app/projects" replace />;
        case 'team_member':
            return <Navigate to="/app/team-hub" replace />;
        default:
            return <Navigate to="/login" replace />;
    }
};

export default DashboardRedirect;
