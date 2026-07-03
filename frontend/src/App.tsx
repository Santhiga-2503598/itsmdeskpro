import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import LoginPage from './pages/auth/LoginPage';

import EndUserDashboard from './pages/end-user/Dashboard';
import MyTickets from './pages/end-user/MyTickets';
import SubmitIncident from './pages/end-user/SubmitIncident';
import TicketDetail from './pages/end-user/TicketDetail';
import ServiceCatalog from './pages/end-user/ServiceCatalog';
import MyRequests from './pages/end-user/MyRequests';

import IncidentQueue from './pages/support/IncidentQueue';
import IncidentDetail from './pages/support/IncidentDetail';

import ProblemList from './pages/problem/ProblemList';
import ProblemDetail from './pages/problem/ProblemDetail';
import KnownErrors from './pages/problem/KnownErrors';

import ChangeQueue from './pages/change/ChangeQueue';
import ChangeDetail from './pages/change/ChangeDetail';
import CABReview from './pages/change/CABReview';

import AssetRegistry from './pages/asset/AssetRegistry';
import LicenseManager from './pages/asset/LicenseManager';
import CMDBView from './pages/asset/CMDBView';

import ReportsDashboard from './pages/reports/ReportsDashboard';

import UserManagement from './pages/admin/UserManagement';
import CatalogAdmin from './pages/admin/CatalogAdmin';
import AuditLogs from './pages/admin/AuditLogs';

import NotificationsPage from './pages/notifications/NotificationsPage';

function DashboardRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;

  switch (user.role) {
    case 'END_USER':       return <Navigate to="/my-dashboard" replace />;
    case 'L1_SUPPORT':
    case 'L2_SUPPORT':
    case 'L3_SUPPORT':     return <Navigate to="/incidents" replace />;
    case 'CHANGE_MANAGER': return <Navigate to="/changes" replace />;
    case 'ASSET_MANAGER':  return <Navigate to="/assets" replace />;
    case 'ADMIN':          return <Navigate to="/admin/users" replace />;
    default:               return <Navigate to="/my-dashboard" replace />;
  }
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        {/* Root redirects to role-based home */}
        <Route path="/" element={<DashboardRedirect />} />
        <Route path="/dashboard" element={<DashboardRedirect />} />

        {/* End User */}
        <Route path="/my-dashboard" element={<ProtectedRoute roles={['END_USER']}><EndUserDashboard /></ProtectedRoute>} />
        <Route path="/my-tickets" element={<ProtectedRoute roles={['END_USER']}><MyTickets /></ProtectedRoute>} />
        <Route path="/my-tickets/:id" element={<ProtectedRoute roles={['END_USER']}><TicketDetail /></ProtectedRoute>} />
        <Route path="/submit-incident" element={<ProtectedRoute roles={['END_USER']}><SubmitIncident /></ProtectedRoute>} />
        <Route path="/catalog" element={<ProtectedRoute roles={['END_USER']}><ServiceCatalog /></ProtectedRoute>} />
        <Route path="/my-requests" element={<ProtectedRoute roles={['END_USER']}><MyRequests /></ProtectedRoute>} />

        {/* Support (L1/L2/L3) */}
        <Route path="/incidents" element={<ProtectedRoute roles={['L1_SUPPORT','L2_SUPPORT','L3_SUPPORT','ADMIN']}><IncidentQueue /></ProtectedRoute>} />
        <Route path="/incidents/:id" element={<ProtectedRoute roles={['L1_SUPPORT','L2_SUPPORT','L3_SUPPORT','ADMIN']}><IncidentDetail /></ProtectedRoute>} />

        {/* Problem Management (L2/L3) */}
        <Route path="/problems" element={<ProtectedRoute roles={['L2_SUPPORT','L3_SUPPORT','ADMIN']}><ProblemList /></ProtectedRoute>} />
        <Route path="/problems/:id" element={<ProtectedRoute roles={['L2_SUPPORT','L3_SUPPORT','ADMIN']}><ProblemDetail /></ProtectedRoute>} />
        <Route path="/known-errors" element={<ProtectedRoute roles={['L2_SUPPORT','L3_SUPPORT','ADMIN']}><KnownErrors /></ProtectedRoute>} />

        {/* Change Management */}
        <Route path="/changes" element={<ProtectedRoute roles={['CHANGE_MANAGER','L3_SUPPORT','ADMIN']}><ChangeQueue /></ProtectedRoute>} />
        <Route path="/changes/:id" element={<ProtectedRoute roles={['CHANGE_MANAGER','L3_SUPPORT','ADMIN']}><ChangeDetail /></ProtectedRoute>} />
        <Route path="/cab-review" element={<ProtectedRoute roles={['CHANGE_MANAGER','ADMIN']}><CABReview /></ProtectedRoute>} />

        {/* Asset Management */}
        <Route path="/assets" element={<ProtectedRoute roles={['ASSET_MANAGER','ADMIN']}><AssetRegistry /></ProtectedRoute>} />
        <Route path="/licenses" element={<ProtectedRoute roles={['ASSET_MANAGER','ADMIN']}><LicenseManager /></ProtectedRoute>} />
        <Route path="/cmdb" element={<ProtectedRoute roles={['ASSET_MANAGER','ADMIN']}><CMDBView /></ProtectedRoute>} />

        {/* Reports */}
        <Route path="/reports" element={<ProtectedRoute roles={['ADMIN','CHANGE_MANAGER','L3_SUPPORT']}><ReportsDashboard /></ProtectedRoute>} />

        {/* Admin */}
        <Route path="/admin/users" element={<ProtectedRoute roles={['ADMIN']}><UserManagement /></ProtectedRoute>} />
        <Route path="/admin/catalog" element={<ProtectedRoute roles={['ADMIN']}><CatalogAdmin /></ProtectedRoute>} />
        <Route path="/admin/audit" element={<ProtectedRoute roles={['ADMIN']}><AuditLogs /></ProtectedRoute>} />

        {/* Notifications — all roles */}
        <Route path="/notifications" element={<NotificationsPage />} />

        {/* Fallback */}
        <Route path="*" element={<DashboardRedirect />} />
      </Route>
    </Routes>
  );
}
