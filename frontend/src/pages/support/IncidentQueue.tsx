import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getAllIncidents, assignIncident, updateIncidentStatus } from '../../api/incidents';
import { PriorityBadge, IncidentStatusBadge } from '../../components/ui/Badge';
import { PageSpinner } from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import type { Incident } from '../../types';
import { Filter } from 'lucide-react';

export default function IncidentQueue() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [assignModal, setAssignModal] = useState<Incident | null>(null);

  const { data: incidents = [], isLoading } = useQuery({ queryKey: ['all-incidents'], queryFn: getAllIncidents });

  const assignMut = useMutation({
    mutationFn: (inc: Incident) => assignIncident(inc.incidentID, { assignedToID: user!.userID }),
    onSuccess: () => { toast.success('Incident assigned to you.'); qc.invalidateQueries({ queryKey: ['all-incidents'] }); setAssignModal(null); },
  });

  const statusMut = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => updateIncidentStatus(id, status),
    onSuccess: () => { toast.success('Status updated.'); qc.invalidateQueries({ queryKey: ['all-incidents'] }); },
  });

  if (isLoading) return <PageSpinner />;

  const filtered = incidents.filter(i =>
    (statusFilter === 'ALL' || i.status === statusFilter) &&
    (priorityFilter === 'ALL' || i.priority === priorityFilter)
  );

  const SLAChip = ({ inc }: { inc: Incident }) => {
    if (!inc.slaDueDate) return null;
    const diff = new Date(inc.slaDueDate).getTime() - Date.now();
    const cls = diff < 0 ? 'bg-red-100 text-red-700' : diff < 2 * 3600000 ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700';
    return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cls}`}>{diff < 0 ? 'BREACHED' : formatDistanceToNow(new Date(inc.slaDueDate))}</span>;
  };

  return (
    <div className="space-y-4">
      <div className="page-header">
        <span className="text-sm text-gray-500">{filtered.length} incident{filtered.length !== 1 ? 's' : ''}</span>
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-gray-400" />
          <select className="select py-1 h-8 text-sm" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="ALL">All Statuses</option>
            {['OPEN','IN_PROGRESS','PENDING','RESOLVED','CLOSED','REOPENED'].map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
          </select>
          <select className="select py-1 h-8 text-sm" value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)}>
            <option value="ALL">All Priorities</option>
            {['P1','P2','P3','P4'].map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState message="No incidents match the current filters." />
        ) : (
          <table className="table-base">
            <thead>
              <tr><th>ID</th><th>Description</th><th>Category</th><th>Priority</th><th>Status</th><th>SLA</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map(inc => (
                <tr key={inc.incidentID}>
                  <td><Link to={`/incidents/${inc.incidentID}`} className="text-primary-600 font-medium hover:underline">INC-{inc.incidentID}</Link></td>
                  <td className="max-w-xs"><p className="truncate text-gray-700">{inc.description}</p></td>
                  <td><span className="badge-gray text-xs">{inc.category}</span></td>
                  <td><PriorityBadge priority={inc.priority} /></td>
                  <td><IncidentStatusBadge status={inc.status} /></td>
                  <td><SLAChip inc={inc} /></td>
                  <td>
                    <div className="flex gap-1">
                      {inc.status === 'OPEN' && (
                        <button onClick={() => assignMut.mutate(inc)} className="btn-primary btn-sm">Assign to me</button>
                      )}
                      {inc.status === 'IN_PROGRESS' && (
                        <>
                          <button onClick={() => statusMut.mutate({ id: inc.incidentID, status: 'RESOLVED' })} className="btn-success btn-sm">Resolve</button>
                          <button onClick={() => statusMut.mutate({ id: inc.incidentID, status: 'PENDING' })} className="btn-secondary btn-sm">Pending</button>
                        </>
                      )}
                    </div>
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
