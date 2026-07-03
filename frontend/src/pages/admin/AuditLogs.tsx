import { useQuery } from '@tanstack/react-query';
import { getAuditLogs } from '../../api/users';
import { PageSpinner } from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import { format } from 'date-fns';
import { Shield } from 'lucide-react';

export default function AuditLogs() {
  const { data: logs = [], isLoading } = useQuery({ queryKey: ['audit-logs'], queryFn: getAuditLogs });
  if (isLoading) return <PageSpinner />;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Shield size={16} className="text-gray-400" />
        <p className="text-sm text-gray-500">{logs.length} audit entries</p>
      </div>

      <div className="card p-0 overflow-hidden">
        {logs.length === 0 ? (
          <EmptyState message="No audit logs found." />
        ) : (
          <table className="table-base">
            <thead>
              <tr><th>Time</th><th>User</th><th>Action</th><th>Entity</th><th>Entity ID</th><th>Details</th></tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log.logID}>
                  <td className="text-xs text-gray-500 whitespace-nowrap">{format(new Date(log.timestamp), 'dd MMM HH:mm:ss')}</td>
                  <td className="text-sm text-gray-700">{log.performedBy?.name ?? `User #${log.performedByID}`}</td>
                  <td>
                    <span className={`badge text-xs ${
                      log.action?.includes('CREATE') ? 'badge-green' :
                      log.action?.includes('DELETE') ? 'badge-red' :
                      log.action?.includes('UPDATE') ? 'badge-blue' : 'badge-gray'
                    }`}>{log.action}</span>
                  </td>
                  <td className="text-sm text-gray-600">{log.entityType ?? '—'}</td>
                  <td className="text-sm text-gray-600">{log.entityID ?? '—'}</td>
                  <td className="max-w-xs"><p className="truncate text-xs text-gray-500">{log.details ?? '—'}</p></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
