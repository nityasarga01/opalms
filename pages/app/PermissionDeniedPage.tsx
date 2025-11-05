
import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/Button';
import NoSymbolIcon from '../../components/icons/NoSymbolIcon'; // A suitable icon for denial
import { useAuth } from '../../contexts/AuthContext';

const PermissionDeniedPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleGoBack = () => {
    if (user?.role === 'ngo_admin') {
      navigate('/app/organization-dashboard');
    } else if (user?.role === 'project_manager') {
      navigate('/app/projects');
    } else if (user?.role === 'team_member') {
      navigate('/app/team-hub');
    } else {
      navigate('/app');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-4">
      <div className="bg-white p-8 rounded-lg shadow-lg text-center max-w-lg">
        <NoSymbolIcon className="w-20 h-20 text-red-500 mx-auto mb-6" />
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Access Denied</h1>
        <p className="text-gray-600 mb-6">
          You do not have the necessary permissions to view this page. Please contact your administrator if you believe this is an error.
        </p>
        <Button onClick={handleGoBack} variant="secondary">
          Go to My Dashboard
        </Button>
      </div>
    </div>
  );
};

export default PermissionDeniedPage;
