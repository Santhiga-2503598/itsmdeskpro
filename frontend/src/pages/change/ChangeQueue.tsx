import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getAllChanges, createChange } from '../../api/changes';
import { ChangeStatusBadge, RiskBadge } from '../../components/ui/Badge';
import { PageSpinner } from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface CreateForm { title: string; description: string; changeType: string; riskLevel: string; plannedStartDate: string; plannedEndDate: string; }

export default function ChangeQueue() {
  const qc = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateForm>({ defaultValues: { changeType: 'NORMAL', riskLevel: 'LOW' } });

  const { data: changes = [], isLoading } = useQuery({ queryKey: ['changes'], queryFn: getAllChanges });

  const createMut = useMutation({
    mutationFn: createChange,
    onSuccess: () => { toast.success('Change request created.'); reset(); setShowCreate(false); qc.invalidateQueries({ queryKey: ['changes'] }); },
    onError: () => toast.error('Failed to create change request.'),
  });

  if (isLoading) return <PageSpinner />;

  return (
    <div className="space-y-4">
      <div className="page-header">
        <p className="text-sm text-gray-500">{changes.length} change requests</p>
        <button onClick={() => setShowCreate(true)} className="btn-primary btn-sm"><Plus size={14} /> New Change</button>
      </div>

      <div className="card p-0 overflow-hidden">
        {changes.length === 0 ? (
          <EmptyState message="No change requests found." />
        ) : (
          <table className="table-base">
            <thead>
              <tr><th>ID</th><th>Title</th><th>Type</th><th>Risk</th><th>Status</th><th>Planned Start</th></tr>
            </thead>
            <tbody>
              {changes.map(ch => (
                <tr key={ch.changeID}>
                  <td><Link to={`/changes/${ch.changeID}`} className="text-primary-600 font-medium hover:underline">CHG-{ch.changeID}</Link></td>
                  <td className="max-w-xs"><p className="truncate font-medium text-gray-800">{ch.title}</p></td>
                  <td><span className="badge-gray text-xs">{ch.changeType}</span></td>
                  <td><RiskBadge risk={ch.riskLevel} /></td>
                  <td><ChangeStatusBadge status={ch.status} /></td>
                  <td className="text-gray-400 text-xs whitespace-nowrap">{formatDistanceToNow(new Date(ch.plannedStartDate), { addSuffix: true })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showCreate && (
        <Modal title="New Change Request" onClose={() => setShowCreate(false)}
          footer={
            <>
              <button onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
              <button form="create-change-form" type="submit" disabled={createMut.isPending} className="btn-primary">
                {createMut.isPending ? 'Submitting…' : 'Submit Change'}
              </button>
            </>
          }>
          <form id="create-change-form" onSubmit={handleSubmit(d => createMut.mutate(d))} className="space-y-4">
            <div>
              <label className="label">Title <span className="text-red-500">*</span></label>
              <input className="input" {...register('title', { required: 'Title is required' })} />
              {errors.title && <p className="text-red-500 text-xs">{errors.title.message}</p>}
            </div>
            <div>
              <label className="label">Description</label>
              <textarea className="textarea" rows={3} {...register('description')} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Change Type</label>
                <select className="select" {...register('changeType')}>
                  {['STANDARD','NORMAL','EMERGENCY'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Risk Level</label>
                <select className="select" {...register('riskLevel')}>
                  {['LOW','MEDIUM','HIGH','VERY_HIGH'].map(r => <option key={r} value={r}>{r.replace('_',' ')}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Planned Start <span className="text-red-500">*</span></label>
                <input type="datetime-local" className="input" {...register('plannedStartDate', { required: true })} />
              </div>
              <div>
                <label className="label">Planned End <span className="text-red-500">*</span></label>
                <input type="datetime-local" className="input" {...register('plannedEndDate', { required: true })} />
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
