
import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, Navigate, useNavigate } from 'react-router-dom';
import Sidebar from '../components/app/Sidebar';
import Navbar from '../components/app/Navbar';
import Breadcrumb from '../components/app/Breadcrumb';
import { useAuth, User } from '../contexts/AuthContext';
import LoadingSpinner from '../components/app/LoadingSpinner';
import Button from '../components/Button';
import { apiClient } from '../utils/apiClient';

// --- NEW IMPERSONATION BAR COMPONENT ---
const ImpersonationBar: React.FC<{ targetUserName: string }> = ({ targetUserName }) => {
    
    const handleExitImpersonation = () => {
        const adminToken = sessionStorage.getItem('impersonating_admin_token');
        
        if (adminToken) {
            localStorage.setItem('opaims-token', adminToken);
            sessionStorage.removeItem('impersonating_admin_token');
            // Navigate and force a full reload to clear all state and re-initialize context
            window.location.href = '/#/app/user-management';
            window.location.reload();
        } else {
            // Failsafe, just log out completely
            localStorage.removeItem('opaims-token');
            sessionStorage.removeItem('impersonating_admin_token');
            window.location.href = '/#/login';
            window.location.reload();
        }
    };

    return (
        <div className="bg-yellow-400 text-black p-2 text-center font-semibold text-sm flex justify-center items-center gap-4 z-50 sticky top-0">
            <span>You are viewing as {targetUserName}.</span>
            <Button size="sm" variant="primary" className="bg-yellow-600 hover:bg-yellow-700 shadow-sm" onClick={handleExitImpersonation}>
                Return to Super Admin
            </Button>
        </div>
    );
};


const AuthenticatedApp: React.FC = () => {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [isImpersonating, setIsImpersonating] = useState<boolean>(false);
  const [isDataLoading, setIsDataLoading] = useState(true);

  // This effect handles the body scrollbar and impersonation status.
  useEffect(() => {
    document.body.classList.add('overflow-hidden');
    setIsImpersonating(!!sessionStorage.getItem('impersonating_admin_token'));
    
    return () => {
        document.body.classList.remove('overflow-hidden');
    };
  }, [location]); 

  // Central data fetching effect
  useEffect(() => {
    const fetchAppData = async () => {
        if (user) {
            setIsDataLoading(true);
            try {
                // Define all endpoints to fetch data from
                const endpoints = {
                    projects: '/projects',
                    users: '/admin/users',
                    mous: '/mous',
                    logframes: '/logframes',
                    reports: '/reports',
                    templates: '/templates',
                    events: '/teamhub/events',
                    articles: '/teamhub/knowledge'
                };

                const results = await Promise.all(
                    Object.values(endpoints).map(ep => apiClient(ep).catch(e => {
                        console.warn(`Failed to fetch ${ep}:`, e.message);
                        return { data: [], error: true };
                    }))
                );

                const dataMap: Record<string, any> = Object.keys(endpoints).reduce((acc, key, index) => {
                    acc[key] = results[index].data;
                    return acc;
                }, {} as Record<string, any>);
                
                // Store fetched data in localStorage
                localStorage.setItem('opaims-projects', JSON.stringify(dataMap.projects || []));
                localStorage.setItem('opaims-users', JSON.stringify((dataMap.users || []).map((u: any) => ({ ...u, id: u._id }))));
                localStorage.setItem('opaims-mous', JSON.stringify(dataMap.mous || []));
                localStorage.setItem('opaims-logframes', JSON.stringify(dataMap.logframes || []));
                localStorage.setItem('opaims-reports', JSON.stringify(dataMap.reports || []));
                localStorage.setItem('opaims-project-templates', JSON.stringify(dataMap.templates || []));
                localStorage.setItem('opaims-events', JSON.stringify(dataMap.events || []));
                localStorage.setItem('opaims-knowledge-articles', JSON.stringify(dataMap.articles || []));
                
                // Dispatch a storage event to notify all components listening to localStorage changes
                window.dispatchEvent(new Event('storage'));
                
            } catch (e) {
                console.error("A critical error occurred while fetching initial app data:", e);
            } finally {
                setIsDataLoading(false);
            }
        } else {
             setIsDataLoading(false);
        }
    };
    
    if(!loading) { // Only fetch data once auth state is resolved
        fetchAppData();
    }
  }, [user, loading]);

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <LoadingSpinner text="Authenticating..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (isDataLoading) {
      return (
           <div className="flex h-screen w-screen items-center justify-center">
                <LoadingSpinner text="Loading your workspace..." />
            </div>
      )
  }

  return (
    <>
      {isImpersonating && user && (
          <ImpersonationBar targetUserName={user.fullName} />
      )}
      <div className={`flex bg-slate-50 ${isImpersonating ? 'h-[calc(100vh-40px)]' : 'h-screen'}`}>
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Navbar />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-100">
            <div className="p-4 sm:p-6 lg:p-8">
                  <Breadcrumb />
                  <Outlet />
            </div>
          </main>
        </div>
      </div>
    </>
  );
};

export default AuthenticatedApp;