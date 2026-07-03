import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getAllProblems, createProblem } from '../../api/problems';
import { ProblemStatusBadge } from '../../components/ui/Badge';
import { PageSpinner } from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface CreateForm { title: string; description: string; priority: string; }

export default function ProblemList() {
  const qc = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateForm>({ defaultValues: { priority: 'MEDIUM' } });

  const { data: problems = [], isLoading } = useQuery({ queryKey: ['problems'], queryFn: getAllProblems });

  const createMut = useMutation({
    mutationFn: createProblem,
    onSuccess: () => { toast.success('Problem record created.'); reset(); setShowCreate(false); qc.invalidateQueries({ queryKey: ['problems'] }); },
    onError: () => toast.error('Failed to create problem.'),
  });

  if (isLoading) return <PageSpinner />;

  return (
    <div className="space-y-4">
      <div className="page-header">
        <p className="text-sm text-gray-500">{problems.length} problem records</p>
        <button onClick={() => setShowCreate(true)} className="btn-primary btn-sm"><Plus size={14} /> New Problem</button>
      </div>

      <div className="card p-0 overflow-hidden">
        {problems.length === 0 ? (
          <EmptyState message="No problem records found." />
        ) : (
          <table className="table-base">
            <thead>
              <tr><th>ID</th><th>Title</th><th>Priority</th><th>Status</th><th>Created</th><th>Known Error?</th></tr>
            </thead>
            <tbody>
              {problems.map(p => (
                <tr key={p.problemID}>
                  <td><Link to={`/problems/${p.problemID}`} className="text-primary-600 font-medium hover:underline">PRB-{p.problemID}</Link></td>
                  <td className="max-w-xs"><p className="truncate font-medium text-gray-800">{p.title}</p></td>
                  <td><span className={`badge text-xs ${p.priority === 'CRITICAL' ? 'badge-red' : p.priority === 'HIGH' ? 'badge-orange' : p.priority === 'MEDIUM' ? 'badge-yellow' : 'badge-gray'}`}>{p.priority}</span></td>
                  <td><ProblemStatusBadge status={p.status} /></td>
                  <td className="text-gray-400 text-xs whitespace-nowrap">{formatDistanceToNow(new Date(p.identificationDate), { addSuffix: true })}</td>
                  <td>{p.knownError ? <span className="badge-red text-xs">Yes</span> : <span className="badge-gray text-xs">No</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showCreate && (
        <Modal title="New Problem Record" onClose={() => setShowCreate(false)}
          footer={
            <>
              <button onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
              <button form="create-problem-form" type="submit" disabled={createMut.isPending} className="btn-primary">
                {createMut.isPending ? 'Creating…' : 'Create Problem'}
              </button>
            </>
          }>
          <form id="create-problem-form" onSubmit={handleSubmit(d => createMut.mutate(d))} className="space-y-4">
            <div>
              <label className="label">Title <span className="text-red-500">*</span></label>
              <input className="input" {...register('title', { required: 'Title is required' })} />
              {errors.title && <p className="text-red-500 text-xs">{errors.title.message}</p>}
            </div>
            <div>
              <label className="label">Description</label>
              <textarea className="textarea" rows={3} {...register('description')} />
            </div>
            <div>
              <label className="label">Priority</label>
              <select className="select" {...register('priority')}>
                {['LOW','MEDIUM','HIGH','CRITICAL'].map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
