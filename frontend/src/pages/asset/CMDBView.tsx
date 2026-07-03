import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAllCIs, createCI } from '../../api/assets';
import { PageSpinner } from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, Database } from 'lucide-react';

interface CreateForm { ciName: string; ciType: string; environment: string; version: string; owner: string; }

const statusColors: Record<string, string> = {
  ACTIVE: 'badge-green', INACTIVE: 'badge-gray', DECOMMISSIONED: 'badge-red', PLANNED: 'badge-yellow',
};
const envColors: Record<string, string> = {
  PRODUCTION: 'bg-red-50 text-red-700', STAGING: 'bg-orange-50 text-orange-700', DEVELOPMENT: 'bg-blue-50 text-blue-700', TEST: 'bg-purple-50 text-purple-700',
};

export default function CMDBView() {
  const qc = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const { register, handleSubmit, reset } = useForm<CreateForm>({ defaultValues: { environment: 'PRODUCTION' } });

  const { data: cis = [], isLoading } = useQuery({ queryKey: ['cis'], queryFn: getAllCIs });

  const createMut = useMutation({
    mutationFn: createCI,
    onSuccess: () => { toast.success('CI created.'); reset(); setShowCreate(false); qc.invalidateQueries({ queryKey: ['cis'] }); },
    onError: () => toast.error('Failed to create CI.'),
  });

  if (isLoading) return <PageSpinner />;

  return (
    <div className="space-y-4">
      <div className="page-header">
        <div className="flex items-center gap-2">
          <Database size={16} className="text-gray-400" />
          <p className="text-sm text-gray-500">{cis.length} configuration items</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary btn-sm"><Plus size={14} /> Add CI</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cis.length === 0 ? (
          <div className="col-span-full"><EmptyState message="No configuration items found." /></div>
        ) : (
          cis.map(ci => (
            <div key={ci.ciID} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm truncate">{ci.ciName}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{ci.ciType}</p>
                </div>
                <span className={`badge text-xs ${statusColors[ci.status] ?? 'badge-gray'}`}>{ci.status}</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${envColors[ci.environment] ?? 'bg-gray-50 text-gray-600'}`}>{ci.environment}</span>
                {ci.version && <span className="text-xs text-gray-400">v{ci.version}</span>}
                {ci.owner && <span className="text-xs text-gray-400">Owner: {ci.owner}</span>}
              </div>
            </div>
          ))
        )}
      </div>

      {showCreate && (
        <Modal title="Add Configuration Item" onClose={() => setShowCreate(false)}
          footer={
            <>
              <button onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
              <button form="create-ci-form" type="submit" disabled={createMut.isPending} className="btn-primary">
                {createMut.isPending ? 'Creating…' : 'Add CI'}
              </button>
            </>
          }>
          <form id="create-ci-form" onSubmit={handleSubmit(d => createMut.mutate(d))} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">CI Name</label>
                <input className="input" {...register('ciName', { required: true })} />
              </div>
              <div>
                <label className="label">CI Type</label>
                <input className="input" placeholder="e.g. Application, Server, DB" {...register('ciType', { required: true })} />
              </div>
              <div>
                <label className="label">Environment</label>
                <select className="select" {...register('environment')}>
                  {['PRODUCTION','STAGING','DEVELOPMENT','TEST'].map(e => <option key={e} value={e}>{e}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Version</label>
                <input className="input" placeholder="e.g. 2.4.1" {...register('version')} />
              </div>
              <div className="col-span-2">
                <label className="label">Owner</label>
                <input className="input" {...register('owner')} />
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
