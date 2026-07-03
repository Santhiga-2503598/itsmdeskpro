import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAllAssets, createAsset, updateAssetStatus } from '../../api/assets';
import { AssetStatusBadge } from '../../components/ui/Badge';
import { PageSpinner } from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';

interface CreateForm { assetTag: string; assetName: string; assetType: string; manufacturer: string; model: string; serialNumber: string; location: string; purchaseDate: string; }

export default function AssetRegistry() {
  const qc = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [typeFilter, setTypeFilter] = useState('ALL');
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateForm>();

  const { data: assets = [], isLoading } = useQuery({ queryKey: ['assets'], queryFn: getAllAssets });

  const createMut = useMutation({
    mutationFn: createAsset,
    onSuccess: () => { toast.success('Asset created.'); reset(); setShowCreate(false); qc.invalidateQueries({ queryKey: ['assets'] }); },
    onError: () => toast.error('Failed to create asset.'),
  });

  const statusMut = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => updateAssetStatus(id, status),
    onSuccess: () => { toast.success('Status updated.'); qc.invalidateQueries({ queryKey: ['assets'] }); },
  });

  if (isLoading) return <PageSpinner />;

  const types = ['ALL', ...Array.from(new Set(assets.map(a => a.assetType)))];
  const filtered = typeFilter === 'ALL' ? assets : assets.filter(a => a.assetType === typeFilter);

  return (
    <div className="space-y-4">
      <div className="page-header">
        <div className="flex items-center gap-2">
          <p className="text-sm text-gray-500">{filtered.length} assets</p>
          <select className="select py-1 h-8 text-sm" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
            {types.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary btn-sm"><Plus size={14} /> Add Asset</button>
      </div>

      <div className="card p-0 overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState message="No assets in the registry." />
        ) : (
          <table className="table-base">
            <thead>
              <tr><th>Tag</th><th>Name</th><th>Type</th><th>Manufacturer</th><th>Location</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a.assetID}>
                  <td className="font-mono text-xs text-primary-600">{a.assetTag}</td>
                  <td className="font-medium text-gray-800">{a.assetName}</td>
                  <td><span className="badge-gray text-xs">{a.assetType}</span></td>
                  <td className="text-gray-600 text-sm">{a.manufacturer ?? '—'}</td>
                  <td className="text-gray-600 text-sm">{a.location ?? '—'}</td>
                  <td><AssetStatusBadge status={a.status} /></td>
                  <td>
                    {a.status === 'IN_USE' && (
                      <button onClick={() => statusMut.mutate({ id: a.assetID, status: 'AVAILABLE' })} className="btn-secondary btn-sm">Return</button>
                    )}
                    {a.status === 'AVAILABLE' && (
                      <button onClick={() => statusMut.mutate({ id: a.assetID, status: 'IN_USE' })} className="btn-primary btn-sm">Allocate</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showCreate && (
        <Modal title="Add New Asset" onClose={() => setShowCreate(false)}
          footer={
            <>
              <button onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
              <button form="create-asset-form" type="submit" disabled={createMut.isPending} className="btn-primary">
                {createMut.isPending ? 'Creating…' : 'Add Asset'}
              </button>
            </>
          }>
          <form id="create-asset-form" onSubmit={handleSubmit(d => createMut.mutate(d))} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Asset Tag <span className="text-red-500">*</span></label>
                <input className="input" {...register('assetTag', { required: true })} />
              </div>
              <div>
                <label className="label">Asset Name <span className="text-red-500">*</span></label>
                <input className="input" {...register('assetName', { required: true })} />
              </div>
              <div>
                <label className="label">Asset Type <span className="text-red-500">*</span></label>
                <select className="select" {...register('assetType', { required: true })}>
                  <option value="">Select type</option>
                  {['LAPTOP','DESKTOP','SERVER','MOBILE','NETWORK_DEVICE','PRINTER','MONITOR','OTHER'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Manufacturer</label>
                <input className="input" {...register('manufacturer')} />
              </div>
              <div>
                <label className="label">Model</label>
                <input className="input" {...register('model')} />
              </div>
              <div>
                <label className="label">Serial Number</label>
                <input className="input" {...register('serialNumber')} />
              </div>
              <div>
                <label className="label">Location</label>
                <input className="input" {...register('location')} />
              </div>
              <div>
                <label className="label">Purchase Date</label>
                <input type="date" className="input" {...register('purchaseDate')} />
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
