import { Bell, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { getUnreadCount } from '../api/notifications';

export default function Navbar({ title }: { title: string }) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const { data } = useQuery({
    queryKey: ['unread-count'],
    queryFn: getUnreadCount,
    refetchInterval: 30000,
  });

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0">
      <h1 className="text-base font-semibold text-gray-800">{title}</h1>
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/notifications')}
          className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700"
        >
          <Bell size={18} />
          {(data?.unreadCount ?? 0) > 0 && (
            <span className="absolute top-1 right-1 h-4 w-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
              {data!.unreadCount > 9 ? '9+' : data!.unreadCount}
            </span>
          )}
        </button>
        <button onClick={handleLogout} className="btn-secondary btn-sm gap-1.5">
          <LogOut size={14} /> Logout
        </button>
      </div>
    </header>
  );
}
