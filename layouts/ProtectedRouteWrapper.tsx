
import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Permission, checkPermission } from '../services/permissionService';
import { Navigate, useLocation } from 'react-router-dom';
import LoadingSpinner from '../components/app/LoadingSpinner';

interface ProtectedRouteWrapperProps {
  permission: Permission;
  children: React.ReactNode;
}

const ProtectedRouteWrapper: React.FC<ProtectedRouteWrapperProps> = ({ permission, children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <LoadingSpinner text="Checking permissions..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!checkPermission(user, permission)) {
    return <Navigate to="/app/permission-denied" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRouteWrapper;
