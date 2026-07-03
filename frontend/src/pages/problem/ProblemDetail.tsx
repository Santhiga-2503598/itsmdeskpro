import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getProblem, updateProblemStatus, linkIncident, createKnownError } from '../../api/problems';
import { ProblemStatusBadge } from '../../components/ui/Badge';
import { PageSpinner } from '../../components/ui/Spinner';
import Modal from '../../components/ui/Modal';
import { ArrowLeft, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function ProblemDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const pID = Number(id);
  const [showKE, setShowKE] = useState(false);
  const [workaround, setWorkaround] = useState('');
  const [solution, setSolution] = useState('');
  const [incID, setIncID] = useState('');

  const { data: problem, isLoading } = useQuery({ queryKey: ['problem', pID], queryFn: () => getProblem(pID) });

  const statusMut = useMutation({
    mutationFn: (status: string) => updateProblemStatus(pID, status),
    onSuccess: () => { toast.success('Status updated.'); qc.invalidateQueries({ queryKey: ['problem', pID] }); },
  });

  const linkMut = useMutation({
    mutationFn: () => linkIncident(pID, Number(incID)),
    onSuccess: () => { toast.success('Incident linked.'); setIncID(''); qc.invalidateQueries({ queryKey: ['problem', pID] }); },
    onError: () => toast.error('Failed to link incident.'),
  });

  const keMut = useMutation({
    mutationFn: () => createKnownError(pID, { workaround, solution }),
    onSuccess: () => { toast.success('Known Error created.'); setShowKE(false); qc.invalidateQueries({ queryKey: ['problem', pID] }); },
    onError: () => toast.error('Failed to create known error.'),
  });

  if (isLoading || !problem) return <PageSpinner />;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="card">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-xs text-gray-400 mb-1">PRB-{problem.problemID}</p>
            <h2 className="text-base font-semibold text-gray-900">{problem.title}</h2>
            {problem.description && <p className="text-sm text-gray-500 mt-1">{problem.description}</p>}
          </div>
          <ProblemStatusBadge status={problem.status} />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm mb-4">
          {[
            ['Priority', problem.priority],
            ['Identified', format(new Date(problem.identificationDate), 'dd MMM yyyy')],
            ['Known Error', problem.knownError ? 'Yes' : 'No'],
          ].map(([l, v]) => (
            <div key={l}><p className="text-gray-400 text-xs">{l}</p><p className="font-medium mt-0.5">{v}</p></div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-100">
          {problem.status === 'LOGGED' && <button onClick={() => statusMut.mutate('UNDER_INVESTIGATION')} className="btn-primary btn-sm">Start Investigation</button>}
          {problem.status === 'UNDER_INVESTIGATION' && <button onClick={() => statusMut.mutate('KNOWN_ERROR')} className="btn-secondary btn-sm">Mark Known Error</button>}
          {problem.status === 'KNOWN_ERROR' && <button onClick={() => statusMut.mutate('RESOLVED')} className="btn-success btn-sm">Resolve</button>}
          {!problem.knownError && <button onClick={() => setShowKE(true)} className="btn-secondary btn-sm"><Plus size={14} /> Create Known Error</button>}
        </div>
      </div>

      {/* Link Incident */}
      <div className="card">
        <h3 className="section-title">Link Incident</h3>
        <div className="flex gap-2">
          <input className="input flex-1" placeholder="Incident ID (e.g. 5)" value={incID} onChange={e => setIncID(e.target.value)} type="number" />
          <button onClick={() => linkMut.mutate()} disabled={!incID} className="btn-primary btn-sm">Link</button>
        </div>
      </div>

      {/* Known Error modal */}
      {showKE && (
        <Modal title="Create Known Error" onClose={() => setShowKE(false)}
          footer={
            <>
              <button onClick={() => setShowKE(false)} className="btn-secondary">Cancel</button>
              <button onClick={() => keMut.mutate()} disabled={keMut.isPending} className="btn-primary">Create</button>
            </>
          }>
          <div className="space-y-4">
            <div><label className="label">Workaround</label><textarea className="textarea" rows={3} value={workaround} onChange={e => setWorkaround(e.target.value)} /></div>
            <div><label className="label">Permanent Solution</label><textarea className="textarea" rows={3} value={solution} onChange={e => setSolution(e.target.value)} /></div>
          </div>
        </Modal>
      )}
    </div>
  );
}
