import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getChange, updateChangeStatus, submitForApproval, recordImplementation } from '../../api/changes';
import { ChangeStatusBadge, RiskBadge } from '../../components/ui/Badge';
import { PageSpinner } from '../../components/ui/Spinner';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { useState } from 'react';
import Modal from '../../components/ui/Modal';

export default function ChangeDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const cID = Number(id);
  const [showImpl, setShowImpl] = useState(false);
  const [outcome, setOutcome] = useState('SUCCESS');
  const [notes, setNotes] = useState('');

  const { data: change, isLoading } = useQuery({ queryKey: ['change', cID], queryFn: () => getChange(cID) });

  const statusMut = useMutation({
    mutationFn: (status: string) => updateChangeStatus(cID, status),
    onSuccess: () => { toast.success('Status updated.'); qc.invalidateQueries({ queryKey: ['change', cID] }); },
  });

  const submitMut = useMutation({
    mutationFn: () => submitForApproval(cID),
    onSuccess: () => { toast.success('Submitted for CAB approval.'); qc.invalidateQueries({ queryKey: ['change', cID] }); },
  });

  const implMut = useMutation({
    mutationFn: () => recordImplementation(cID, { outcome, notes }),
    onSuccess: () => { toast.success('Implementation recorded.'); setShowImpl(false); qc.invalidateQueries({ queryKey: ['change', cID] }); },
  });

  if (isLoading || !change) return <PageSpinner />;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="card">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-xs text-gray-400 mb-1">CHG-{change.changeID}</p>
            <h2 className="text-base font-semibold text-gray-900">{change.title}</h2>
            {change.description && <p className="text-sm text-gray-500 mt-1">{change.description}</p>}
          </div>
          <div className="flex gap-2">
            <RiskBadge risk={change.riskLevel} />
            <ChangeStatusBadge status={change.status} />
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm mb-4">
          {[
            ['Type', change.changeType],
            ['Requester', change.requestedBy?.name ?? '—'],
            ['Planned Start', format(new Date(change.plannedStartDate), 'dd MMM yyyy HH:mm')],
            ['Planned End', format(new Date(change.plannedEndDate), 'dd MMM yyyy HH:mm')],
          ].map(([l, v]) => (
            <div key={l}><p className="text-gray-400 text-xs">{l}</p><p className="font-medium mt-0.5">{v}</p></div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-100">
          {change.status === 'DRAFT' && <button onClick={() => submitMut.mutate()} className="btn-primary btn-sm">Submit for CAB Approval</button>}
          {change.status === 'APPROVED' && <button onClick={() => statusMut.mutate('IN_PROGRESS')} className="btn-primary btn-sm">Start Implementation</button>}
          {change.status === 'IN_PROGRESS' && <button onClick={() => setShowImpl(true)} className="btn-success btn-sm">Record Implementation</button>}
          {change.status === 'DRAFT' && <button onClick={() => statusMut.mutate('CANCELLED')} className="btn-danger btn-sm">Cancel</button>}
        </div>
      </div>

      {/* CAB Reviews */}
      {change.cabReviews && change.cabReviews.length > 0 && (
        <div className="card">
          <h3 className="section-title">CAB Reviews</h3>
          <div className="space-y-2">
            {change.cabReviews.map((rev, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium">Reviewer #{rev.reviewerID}</p>
                  {rev.comments && <p className="text-xs text-gray-500">{rev.comments}</p>}
                </div>
                <span className={`badge text-xs ${rev.decision === 'APPROVED' ? 'badge-green' : rev.decision === 'REJECTED' ? 'badge-red' : 'badge-yellow'}`}>{rev.decision}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {showImpl && (
        <Modal title="Record Implementation" onClose={() => setShowImpl(false)}
          footer={
            <>
              <button onClick={() => setShowImpl(false)} className="btn-secondary">Cancel</button>
              <button onClick={() => implMut.mutate()} disabled={implMut.isPending} className="btn-primary">Record</button>
            </>
          }>
          <div className="space-y-4">
            <div>
              <label className="label">Outcome</label>
              <select className="select" value={outcome} onChange={e => setOutcome(e.target.value)}>
                {['SUCCESS','PARTIAL_SUCCESS','FAILED','ROLLED_BACK'].map(o => <option key={o} value={o}>{o.replace('_',' ')}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Implementation Notes</label>
              <textarea className="textarea" rows={4} value={notes} onChange={e => setNotes(e.target.value)} />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
