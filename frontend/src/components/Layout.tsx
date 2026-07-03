import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const titles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/my-tickets': 'My Tickets',
  '/submit-incident': 'Report Incident',
  '/catalog': 'Service Catalog',
  '/my-requests': 'My Requests',
  '/incidents': 'Incident Queue',
  '/requests': 'Service Requests',
  '/problems': 'Problem Management',
  '/known-errors': 'Known Error Database',
  '/changes': 'Change Management',
  '/assets': 'Asset Registry',
  '/licenses': 'Software Licenses',
  '/config-items': 'CMDB',
  '/reports': 'Analytics & Reports',
  '/users': 'User Management',
  '/catalog-admin': 'Service Catalog Admin',
  '/audit-logs': 'Audit Logs',
  '/notifications': 'Notifications',
};

export default function Layout() {
  const { pathname } = useLocation();
  const base = '/' + pathname.split('/')[1];
  const title = titles[base] ?? 'ITSMDeskPro';

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Navbar title={title} />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
