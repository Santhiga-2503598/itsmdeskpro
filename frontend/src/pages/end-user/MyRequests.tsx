import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getMyRequests } from '../../api/catalog';
import { ServiceRequestStatusBadge } from '../../components/ui/Badge';
import { PageSpinner } from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import { formatDistanceToNow } from 'date-fns';
import { ShoppingCart } from 'lucide-react';

export default function MyRequests() {
  const { data: requests = [], isLoading } = useQuery({ queryKey: ['my-requests'], queryFn: getMyRequests });
  if (isLoading) return <PageSpinner />;

  return (
    <div className="space-y-4">
      <div className="page-header">
        <p className="text-sm text-gray-500">{requests.length} request{requests.length !== 1 ? 's' : ''} total</p>
        <Link to="/catalog" className="btn-primary btn-sm"><ShoppingCart size={14} /> Browse Catalog</Link>
      </div>
      <div className="card p-0 overflow-hidden">
        {requests.length === 0 ? (
          <EmptyState message="No service requests submitted yet." />
        ) : (
          <table className="table-base">
            <thead>
              <tr><th>ID</th><th>Service Item</th><th>Details</th><th>Status</th><th>Submitted</th></tr>
            </thead>
            <tbody>
              {requests.map(req => (
                <tr key={req.requestID}>
                  <td className="font-medium text-primary-600">REQ-{req.requestID}</td>
                  <td>{req.catalogItem?.serviceName ?? '—'}</td>
                  <td className="max-w-xs"><p className="truncate text-gray-600 text-sm">{req.details ?? '—'}</p></td>
                  <td><ServiceRequestStatusBadge status={req.status} /></td>
                  <td className="text-gray-400 text-xs whitespace-nowrap">{formatDistanceToNow(new Date(req.submissionDate), { addSuffix: true })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
