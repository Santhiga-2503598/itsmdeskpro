import { useQuery } from '@tanstack/react-query';
import { Ticket, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getMyIncidents } from '../../api/incidents';
import { getMyRequests } from '../../api/catalog';
import StatCard from '../../components/ui/StatCard';
import { PriorityBadge, IncidentStatusBadge } from '../../components/ui/Badge';
import { PageSpinner } from '../../components/ui/Spinner';
import { formatDistanceToNow } from 'date-fns';

export default function EndUserDashboard() {
  const { data: incidents = [], isLoading: iL } = useQuery({ queryKey: ['my-incidents'], queryFn: getMyIncidents });
  const { data: requests = [], isLoading: rL } = useQuery({ queryKey: ['my-requests'], queryFn: getMyRequests });

  if (iL || rL) return <PageSpinner />;

  const open = incidents.filter(i => i.status === 'OPEN' || i.status === 'IN_PROGRESS' || i.status === 'REOPENED').length;
  const resolved = incidents.filter(i => i.status === 'RESOLVED' || i.status === 'CLOSED').length;
  const pending = incidents.filter(i => i.status === 'PENDING').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Incidents"    value={incidents.length}  icon={<Ticket size={20} />}      color="blue" />
        <StatCard label="Open / In Progress" value={open}              icon={<AlertTriangle size={20} />} color="orange" />
        <StatCard label="Pending"            value={pending}           icon={<Clock size={20} />}       color="yellow" />
        <StatCard label="Resolved"           value={resolved}          icon={<CheckCircle size={20} />} color="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Incidents */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title mb-0">Recent Incidents</h3>
            <Link to="/my-tickets" className="text-xs text-primary-600 hover:underline">View all</Link>
          </div>
          {incidents.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">No incidents reported yet.</p>
          ) : (
            <div className="space-y-2">
              {incidents.slice(0, 5).map(inc => (
                <Link to={`/my-tickets/${inc.incidentID}`} key={inc.incidentID}
                  className="flex items-start justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors border border-gray-100">
                  <div className="flex-1 min-w-0 mr-3">
                    <p className="text-sm font-medium text-gray-800 truncate">{inc.description}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{formatDistanceToNow(new Date(inc.loggedDate), { addSuffix: true })}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <PriorityBadge priority={inc.priority} />
                    <IncidentStatusBadge status={inc.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
          <Link to="/submit-incident" className="btn-primary w-full justify-center mt-4">
            + Report New Incident
          </Link>
        </div>

        {/* My Service Requests */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title mb-0">Service Requests</h3>
            <Link to="/my-requests" className="text-xs text-primary-600 hover:underline">View all</Link>
          </div>
          {requests.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">No service requests yet.</p>
          ) : (
            <div className="space-y-2">
              {requests.slice(0, 5).map(req => (
                <div key={req.requestID} className="flex items-center justify-between p-3 rounded-lg border border-gray-100">
                  <div>
                    <p className="text-sm font-medium text-gray-800">REQ-{req.requestID}</p>
                    <p className="text-xs text-gray-400">{formatDistanceToNow(new Date(req.submissionDate), { addSuffix: true })}</p>
                  </div>
                  <span className="badge-blue">{req.status.replace('_', ' ')}</span>
                </div>
              ))}
            </div>
          )}
          <Link to="/catalog" className="btn-secondary w-full justify-center mt-4">
            Browse Service Catalog
          </Link>
        </div>
      </div>
    </div>
  );
}
