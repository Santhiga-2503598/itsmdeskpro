import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getMyIncidents } from '../../api/incidents';
import { PriorityBadge, IncidentStatusBadge } from '../../components/ui/Badge';
import { PageSpinner } from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import { formatDistanceToNow } from 'date-fns';
import { Plus } from 'lucide-react';

export default function MyTickets() {
  const { data: incidents = [], isLoading } = useQuery({ queryKey: ['my-incidents'], queryFn: getMyIncidents });

  if (isLoading) return <PageSpinner />;

  return (
    <div className="space-y-4">
      <div className="page-header">
        <p className="text-sm text-gray-500">{incidents.length} incident{incidents.length !== 1 ? 's' : ''} total</p>
        <Link to="/submit-incident" className="btn-primary btn-sm"><Plus size={14} /> Report Incident</Link>
      </div>

      <div className="card p-0 overflow-hidden">
        {incidents.length === 0 ? (
          <EmptyState message="You haven't reported any incidents yet." />
        ) : (
          <table className="table-base">
            <thead>
              <tr>
                <th>ID</th><th>Description</th><th>Category</th>
                <th>Priority</th><th>Status</th><th>Logged</th><th>SLA Due</th>
              </tr>
            </thead>
            <tbody>
              {incidents.map(inc => (
                <tr key={inc.incidentID}>
                  <td><Link to={`/my-tickets/${inc.incidentID}`} className="text-primary-600 font-medium hover:underline">INC-{inc.incidentID}</Link></td>
                  <td className="max-w-xs"><p className="truncate text-gray-700">{inc.description}</p></td>
                  <td><span className="badge-gray">{inc.category}</span></td>
                  <td><PriorityBadge priority={inc.priority} /></td>
                  <td><IncidentStatusBadge status={inc.status} /></td>
                  <td className="text-gray-500 text-xs whitespace-nowrap">{formatDistanceToNow(new Date(inc.loggedDate), { addSuffix: true })}</td>
                  <td className="text-gray-500 text-xs whitespace-nowrap">
                    {inc.slaDueDate ? formatDistanceToNow(new Date(inc.slaDueDate), { addSuffix: true }) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
