import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getPendingCABChanges, submitCABDecision } from '../../api/changes';
import { ChangeStatusBadge, RiskBadge } from '../../components/ui/Badge';
import { PageSpinner } from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import { useState } from 'react';
import Modal from '../../components/ui/Modal';
import toast from 'react-hot-toast';
import type { ChangeRequest } from '../../types';
import { format } from 'date-fns';

export default function CABReview() {
  const qc = useQueryClient();
  const [selected, setSelected] = useState<ChangeRequest | null>(null);
  const [decision, setDecision] = useState('APPROVED');
  const [comments, setComments] = useState('');

  const { data: changes = [], isLoading } = useQuery({ queryKey: ['cab-pending'], queryFn: getPendingCABChanges });

  const decideMut = useMutation({
    mutationFn: () => submitCABDecision(selected!.changeID, { decision, comments }),
    onSuccess: () => { toast.success('CAB decision submitted.'); setSelected(null); setComments(''); qc.invalidateQueries({ queryKey: ['cab-pending'] }); },
    onError: () => toast.error('Failed to submit decision.'),
  });

  if (isLoading) return <PageSpinner />;

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500">{changes.length} pending CAB review{changes.length !== 1 ? 's' : ''}</p>
      <div className="grid grid-cols-1 gap-4">
        {changes.length === 0 ? (
          <EmptyState message="No changes pending CAB review." />
        ) : (
          changes.map(ch => (
            <div key={ch.changeID} className="card flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-gray-400">CHG-{ch.changeID}</span>
                  <RiskBadge risk={ch.riskLevel} />
                  <ChangeStatusBadge status={ch.status} />
                </div>
                <h3 className="font-semibold text-gray-900 text-sm">{ch.title}</h3>
                {ch.description && <p className="text-xs text-gray-500 mt-1">{ch.description}</p>}
                <div className="flex gap-4 mt-2 text-xs text-gray-400">
                  <span>Start: {format(new Date(ch.plannedStartDate), 'dd MMM yyyy')}</span>
                  <span>End: {format(new Date(ch.plannedEndDate), 'dd MMM yyyy')}</span>
                  <span>Type: {ch.changeType}</span>
                </div>
              </div>
              <button onClick={() => { setSelected(ch); setDecision('APPROVED'); setComments(''); }}
                className="btn-primary btn-sm shrink-0">Review</button>
            </div>
          ))
        )}
      </div>

      {selected && (
        <Modal title={`CAB Review — CHG-${selected.changeID}`} onClose={() => setSelected(null)}
          footer={
            <>
              <button onClick={() => setSelected(null)} className="btn-secondary">Cancel</button>
              <button onClick={() => decideMut.mutate()} disabled={decideMut.isPending}
                className={decision === 'APPROVED' ? 'btn-success' : 'btn-danger'}>
                {decideMut.isPending ? 'Submitting…' : `Submit ${decision}`}
              </button>
            </>
          }>
          <div className="space-y-4">
            <p className="text-sm text-gray-600 font-medium">{selected.title}</p>
            <div>
              <label className="label">Decision</label>
              <div className="flex gap-3">
                {['APPROVED','REJECTED','DEFERRED'].map(d => (
                  <button key={d} onClick={() => setDecision(d)}
                    className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-colors ${decision === d
                      ? d === 'APPROVED' ? 'bg-green-100 border-green-400 text-green-700'
                        : d === 'REJECTED' ? 'bg-red-100 border-red-400 text-red-700'
                        : 'bg-yellow-100 border-yellow-400 text-yellow-700'
                      : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Comments</label>
              <textarea className="textarea" rows={3} value={comments} onChange={e => setComments(e.target.value)} />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
