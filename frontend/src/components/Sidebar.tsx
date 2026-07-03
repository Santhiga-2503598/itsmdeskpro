import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Ticket, BookOpen, ShoppingBag, AlertTriangle,
  GitBranch, HardDrive, BarChart2, Bell, Users, Settings, Shield
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface NavItem { to: string; icon: React.ReactNode; label: string }

export default function Sidebar() {
  const { user } = useAuth();
  const role = user?.role;

  const endUserLinks: NavItem[] = [
    { to: '/dashboard',       icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
    { to: '/my-tickets',      icon: <Ticket size={18} />,          label: 'My Tickets' },
    { to: '/submit-incident', icon: <AlertTriangle size={18} />,   label: 'Report Incident' },
    { to: '/catalog',         icon: <BookOpen size={18} />,        label: 'Service Catalog' },
    { to: '/my-requests',     icon: <ShoppingBag size={18} />,     label: 'My Requests' },
    { to: '/notifications',   icon: <Bell size={18} />,            label: 'Notifications' },
  ];

  const supportLinks: NavItem[] = [
    { to: '/dashboard',     icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
    { to: '/incidents',     icon: <Ticket size={18} />,          label: 'Incident Queue' },
    { to: '/requests',      icon: <ShoppingBag size={18} />,     label: 'Service Requests' },
    { to: '/notifications', icon: <Bell size={18} />,            label: 'Notifications' },
  ];

  const l2l3Links: NavItem[] = [
    { to: '/dashboard',     icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
    { to: '/incidents',     icon: <Ticket size={18} />,          label: 'Incident Queue' },
    { to: '/problems',      icon: <AlertTriangle size={18} />,   label: 'Problems' },
    { to: '/known-errors',  icon: <Shield size={18} />,          label: 'Known Errors' },
    { to: '/notifications', icon: <Bell size={18} />,            label: 'Notifications' },
  ];

  const changeLinks: NavItem[] = [
    { to: '/dashboard',     icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
    { to: '/changes',       icon: <GitBranch size={18} />,       label: 'Changes' },
    { to: '/notifications', icon: <Bell size={18} />,            label: 'Notifications' },
  ];

  const assetLinks: NavItem[] = [
    { to: '/dashboard',     icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
    { to: '/assets',        icon: <HardDrive size={18} />,       label: 'Assets' },
    { to: '/licenses',      icon: <Shield size={18} />,          label: 'Licenses' },
    { to: '/config-items',  icon: <Settings size={18} />,        label: 'CMDB' },
    { to: '/notifications', icon: <Bell size={18} />,            label: 'Notifications' },
  ];

  const adminLinks: NavItem[] = [
    { to: '/dashboard',     icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
    { to: '/incidents',     icon: <Ticket size={18} />,          label: 'Incidents' },
    { to: '/requests',      icon: <ShoppingBag size={18} />,     label: 'Service Requests' },
    { to: '/problems',      icon: <AlertTriangle size={18} />,   label: 'Problems' },
    { to: '/changes',       icon: <GitBranch size={18} />,       label: 'Changes' },
    { to: '/assets',        icon: <HardDrive size={18} />,       label: 'Assets' },
    { to: '/licenses',      icon: <Shield size={18} />,          label: 'Licenses' },
    { to: '/reports',       icon: <BarChart2 size={18} />,       label: 'Reports' },
    { to: '/users',         icon: <Users size={18} />,           label: 'Users' },
    { to: '/catalog-admin', icon: <BookOpen size={18} />,        label: 'Catalog Admin' },
    { to: '/audit-logs',    icon: <Settings size={18} />,        label: 'Audit Logs' },
    { to: '/notifications', icon: <Bell size={18} />,            label: 'Notifications' },
  ];

  const links = role === 'END_USER' ? endUserLinks
    : role === 'L1_SUPPORT' ? supportLinks
    : (role === 'L2_SUPPORT' || role === 'L3_SUPPORT') ? l2l3Links
    : role === 'CHANGE_MANAGER' ? changeLinks
    : role === 'ASSET_MANAGER' ? assetLinks
    : adminLinks;

  const roleLabel: Record<string, string> = {
    END_USER: 'End User Portal', L1_SUPPORT: 'L1 Support Console',
    L2_SUPPORT: 'L2 Workbench', L3_SUPPORT: 'L3 Workbench',
    CHANGE_MANAGER: 'Change Manager', ASSET_MANAGER: 'Asset Manager', ADMIN: 'Admin Console'
  };

  return (
    <aside className="w-60 shrink-0 h-screen bg-white border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary-600 flex items-center justify-center">
            <Shield size={16} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-sm text-gray-900">ITSMDeskPro</p>
            <p className="text-xs text-gray-400">{role ? roleLabel[role] : ''}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 flex flex-col gap-0.5">
        {links.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              isActive ? 'sidebar-link-active' : 'sidebar-link-inactive'
            }
          >
            {icon}
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User chip */}
      <div className="px-3 py-3 border-t border-gray-100">
        <div className="flex items-center gap-2 px-2 py-1.5">
          <div className="h-7 w-7 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-bold">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-800 truncate">{user?.name}</p>
            <p className="text-xs text-gray-400 truncate">{user?.email}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
