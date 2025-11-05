import React from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegistrationPage from './pages/RegistrationPage';
import DemoPage from './pages/DemoPage';
import TermsPage from './pages/TermsPage';
import PrivacyPage from './pages/PrivacyPage';
import DisclaimerPage from './pages/DisclaimerPage';
import ContactPage from './pages/ContactPage';
import AuthenticatedApp from './layouts/AuthenticatedApp';
import DashboardRedirect from './pages/app/DashboardRedirect';
import SuperAdminDashboard from './pages/app/SuperAdminDashboard';
import OrganizationAdminDashboard from './pages/app/NgoAdminDashboard';
import FinancialsPage from './pages/app/FinancialsPage';
import GrantProposalAiPage from './pages/app/GrantProposalAiPage';
import ProjectCalendarPage from './pages/app/ProjectCalendarPage';
import MyProjectsPage from './pages/app/MyProjectsPage';
import ProjectDetailPage from './pages/app/ProjectDetailPage';
import MouTrackerPage from './pages/app/MouTrackerPage';
import ProjectImpactDashboardPage from './pages/app/ProjectImpactDashboardPage';
import ProjectTemplatesPage from './pages/app/ProjectTemplatesPage';
import TeamHubPage from './pages/app/TeamHubPage';
import ReportsPage from './pages/app/ReportsPage';
import { AuthProvider, applyTheme } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { NotificationProvider } from './contexts/NotificationContext';
import LogFramesPage from './pages/app/LogFramesPage';
import UserManagementPage from './pages/app/UserManagementPage';
import AcceptInvitationPage from './pages/app/AcceptInvitationPage';
import ProfileSettingsPage from './pages/app/ProfileSettingsPage';
import OrganizationSettingsPage from './pages/app/OrganizationSettingsPage';
import MouDetailPage from './pages/app/MouDetailPage';
import ProtectedRouteWrapper from './layouts/ProtectedRouteWrapper';
import { PERMISSIONS } from './services/permissionService';
import PermissionDeniedPage from './pages/app/PermissionDeniedPage';
import RoleManagementPage from './pages/app/RoleManagementPage';
import AuditLogPage from './pages/app/AuditLogPage';
import UserProfilePage from './pages/app/UserProfilePage';
import OrganizationManagementPage from './pages/app/OrganizationManagementPage';
import PlatformSettingsPage from './pages/app/PlatformSettingsPage';
import AboutPage from './pages/AboutPage';
import MySubscriptionPage from './pages/app/MySubscriptionPage';
import SubscriptionPage from './pages/app/SubscriptionPage';


// Helper component to handle scrolling for section links on the landing page
const ScrollToSectionManager: React.FC = () => {
  const location = useLocation();

  React.useEffect(() => {
    if (location.hash) {
      const id = location.hash.substring(1);
      // Wait for the new page to potentially render before scrolling
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else if (location.pathname === '/' && !location.hash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location]);

  return null;
};

const ThemedApp: React.FC = () => {
  
  React.useEffect(() => {
    // Apply theme on initial load based on localStorage or system preference
    const storedUser = localStorage.getItem('opaims-currentUser');
    if (storedUser) {
        try {
            const user = JSON.parse(storedUser);
            applyTheme(user.theme);
        } catch (e) {
            applyTheme('system');
        }
    } else {
        applyTheme('system');
    }
  }, []);

  return (
    <HashRouter>
      <ScrollToSectionManager />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/demo" element={<DemoPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegistrationPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/disclaimer" element={<DisclaimerPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/accept-invitation" element={<AcceptInvitationPage />} />
        
        <Route path="/app" element={<AuthenticatedApp />}>
          <Route index element={<DashboardRedirect />} /> 
          <Route path="dashboard" element={<DashboardRedirect />} />
          <Route path="permission-denied" element={<PermissionDeniedPage />} />
          
          <Route path="super-admin-dashboard" element={<ProtectedRouteWrapper permission={PERMISSIONS.VIEW_SUPER_ADMIN_DASHBOARD}><SuperAdminDashboard /></ProtectedRouteWrapper>} />
          <Route path="organization-dashboard" element={<ProtectedRouteWrapper permission={PERMISSIONS.VIEW_ORGANIZATION_DASHBOARD}><OrganizationAdminDashboard /></ProtectedRouteWrapper>} />
          
          <Route path="financials" element={<ProtectedRouteWrapper permission={PERMISSIONS.VIEW_FINANCIALS}><FinancialsPage /></ProtectedRouteWrapper>} />
          <Route path="grant-proposal-ai" element={<ProtectedRouteWrapper permission={PERMISSIONS.VIEW_GRANT_PROPOSAL_AI}><GrantProposalAiPage /></ProtectedRouteWrapper>} />
          <Route path="me-logframes" element={<ProtectedRouteWrapper permission={PERMISSIONS.VIEW_LOGFRAMES}><LogFramesPage /></ProtectedRouteWrapper>} />
          <Route path="mou-tracker" element={<ProtectedRouteWrapper permission={PERMISSIONS.VIEW_MOU_TRACKER}><MouTrackerPage /></ProtectedRouteWrapper>} />
          <Route path="mou-tracker/:mouId" element={<ProtectedRouteWrapper permission={PERMISSIONS.VIEW_MOU_TRACKER}><MouDetailPage /></ProtectedRouteWrapper>} />
          <Route path="project-calendar" element={<ProtectedRouteWrapper permission={PERMISSIONS.VIEW_CALENDAR}><ProjectCalendarPage /></ProtectedRouteWrapper>} />
          <Route path="projects" element={<ProtectedRouteWrapper permission={PERMISSIONS.VIEW_PROJECTS_LIST}><MyProjectsPage /></ProtectedRouteWrapper>} />
          <Route path="projects/:projectId" element={<ProjectDetailPage />} />
          <Route path="projects/:projectId/impact" element={<ProtectedRouteWrapper permission={PERMISSIONS.PROJECT_VIEW_IMPACT_DASHBOARD}><ProjectImpactDashboardPage /></ProtectedRouteWrapper>} />
          <Route path="reports" element={<ProtectedRouteWrapper permission={PERMISSIONS.VIEW_REPORTS}><ReportsPage /></ProtectedRouteWrapper>} />
          <Route path="team-hub" element={<ProtectedRouteWrapper permission={PERMISSIONS.VIEW_TEAM_HUB}><TeamHubPage /></ProtectedRouteWrapper>} />
          
          {/* Administration */}
          <Route path="user-management" element={<ProtectedRouteWrapper permission={PERMISSIONS.VIEW_USER_MANAGEMENT}><UserManagementPage /></ProtectedRouteWrapper>} />
          <Route path="users/:userId" element={<UserProfilePage />} />
          <Route path="role-management" element={<ProtectedRouteWrapper permission={PERMISSIONS.VIEW_ROLE_MANAGEMENT}><RoleManagementPage /></ProtectedRouteWrapper>} />
          <Route path="audit-log" element={<ProtectedRouteWrapper permission={PERMISSIONS.VIEW_AUDIT_LOG}><AuditLogPage /></ProtectedRouteWrapper>} />
          <Route path="organization-management" element={<ProtectedRouteWrapper permission={PERMISSIONS.PLATFORM_MANAGE_ORGANIZATIONS}><OrganizationManagementPage /></ProtectedRouteWrapper>} />
          <Route path="platform-settings" element={<ProtectedRouteWrapper permission={PERMISSIONS.PLATFORM_MANAGE_SETTINGS}><PlatformSettingsPage /></ProtectedRouteWrapper>} />


          {/* Settings */}
          <Route path="profile-settings" element={<ProfileSettingsPage />} />
          <Route path="organization-settings" element={<ProtectedRouteWrapper permission={PERMISSIONS.VIEW_ORGANIZATION_SETTINGS}><OrganizationSettingsPage /></ProtectedRouteWrapper>} />
          <Route path="my-subscription" element={<ProtectedRouteWrapper permission={PERMISSIONS.VIEW_BILLING_AND_SUBSCRIPTION}><MySubscriptionPage /></ProtectedRouteWrapper>} />
          <Route path="subscriptions" element={<ProtectedRouteWrapper permission={PERMISSIONS.VIEW_BILLING_AND_SUBSCRIPTION}><SubscriptionPage /></ProtectedRouteWrapper>} />
          
          <Route path="project-templates" element={<ProtectedRouteWrapper permission={PERMISSIONS.VIEW_TEMPLATES}><ProjectTemplatesPage /></ProtectedRouteWrapper>} />
        </Route>
      </Routes>
    </HashRouter>
  )
};

const App: React.FC = () => {
  return (
    <ToastProvider>
      <AuthProvider>
        <NotificationProvider>
          <ThemedApp />
        </NotificationProvider>
      </AuthProvider>
    </ToastProvider>
  );
};

export default App;
