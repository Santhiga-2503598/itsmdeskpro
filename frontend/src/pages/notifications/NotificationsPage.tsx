import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getNotifications, markNotificationRead, markAllRead } from '../../api/notifications';
import { PageSpinner } from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import { Bell, CheckCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

export default function NotificationsPage() {
  const qc = useQueryClient();
  const { data: notifications = [], isLoading } = useQuery({ queryKey: ['notifications'], queryFn: getNotifications });

  const readMut = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const readAllMut = useMutation({
    mutationFn: markAllRead,
    onSuccess: () => { toast.success('All notifications marked read.'); qc.invalidateQueries({ queryKey: ['notifications'] }); },
  });

  if (isLoading) return <PageSpinner />;

  const unread = notifications.filter(n => n.status === 'UNREAD').length;

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="page-header">
        <div className="flex items-center gap-2">
          <Bell size={16} className="text-gray-500" />
          <p className="text-sm text-gray-500">{unread} unread of {notifications.length}</p>
        </div>
        {unread > 0 && (
          <button onClick={() => readAllMut.mutate()} disabled={readAllMut.isPending} className="btn-secondary btn-sm">
            <CheckCheck size={14} /> Mark all read
          </button>
        )}
      </div>

      <div className="space-y-2">
        {notifications.length === 0 ? (
          <EmptyState message="You're all caught up! No notifications." />
        ) : (
          notifications.map(n => (
            <div key={n.notificationID}
              onClick={() => n.status === 'UNREAD' && readMut.mutate(n.notificationID)}
              className={`card flex items-start gap-3 cursor-pointer transition-colors hover:bg-gray-50 ${n.status === 'UNREAD' ? 'border-primary-200 bg-primary-50/30' : ''}`}>
              <div className={`h-2 w-2 rounded-full mt-2 shrink-0 ${n.status === 'UNREAD' ? 'bg-primary-500' : 'bg-transparent'}`} />
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${n.status === 'UNREAD' ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>{n.message}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="badge-blue text-xs">{n.category.replace('_',' ')}</span>
                  <span className="text-xs text-gray-400">{formatDistanceToNow(new Date(n.createdDate), { addSuffix: true })}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
