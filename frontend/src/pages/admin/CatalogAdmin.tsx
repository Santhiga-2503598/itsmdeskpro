import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getCatalog, createCatalogItem, toggleCatalogItem } from '../../api/catalog';
import { PageSpinner } from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, Eye, EyeOff } from 'lucide-react';

interface CreateForm { serviceName: string; description: string; category: string; fulfilmentSLAHours: number; approvalRequired: boolean; }

export default function CatalogAdmin() {
  const qc = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const { register, handleSubmit, reset } = useForm<CreateForm>({ defaultValues: { approvalRequired: false, fulfilmentSLAHours: 24 } });

  const { data: items = [], isLoading } = useQuery({ queryKey: ['catalog'], queryFn: getCatalog });

  const createMut = useMutation({
    mutationFn: createCatalogItem,
    onSuccess: () => { toast.success('Catalog item created.'); reset(); setShowCreate(false); qc.invalidateQueries({ queryKey: ['catalog'] }); },
    onError: () => toast.error('Failed to create item.'),
  });

  const toggleMut = useMutation({
    mutationFn: (id: number) => toggleCatalogItem(id),
    onSuccess: () => { toast.success('Item status toggled.'); qc.invalidateQueries({ queryKey: ['catalog'] }); },
  });

  if (isLoading) return <PageSpinner />;

  return (
    <div className="space-y-4">
      <div className="page-header">
        <p className="text-sm text-gray-500">{items.length} catalog items</p>
        <button onClick={() => setShowCreate(true)} className="btn-primary btn-sm"><Plus size={14} /> Add Item</button>
      </div>

      <div className="card p-0 overflow-hidden">
        {items.length === 0 ? (
          <EmptyState message="No catalog items found." />
        ) : (
          <table className="table-base">
            <thead>
              <tr><th>Service Name</th><th>Category</th><th>SLA (h)</th><th>Approval</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr key={item.itemID}>
                  <td>
                    <p className="font-medium text-gray-800 text-sm">{item.serviceName}</p>
                    {item.description && <p className="text-xs text-gray-400 truncate max-w-xs">{item.description}</p>}
                  </td>
                  <td><span className="badge-blue text-xs">{item.category}</span></td>
                  <td className="text-sm text-gray-600">{item.fulfilmentSLAHours ?? '—'}</td>
                  <td>{item.approvalRequired ? <span className="badge-yellow text-xs">Required</span> : <span className="badge-gray text-xs">None</span>}</td>
                  <td><span className={`badge text-xs ${item.isActive ? 'badge-green' : 'badge-gray'}`}>{item.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td>
                    <button onClick={() => toggleMut.mutate(item.itemID)}
                      className={`btn-sm ${item.isActive ? 'btn-secondary' : 'btn-primary'}`}>
                      {item.isActive ? <><EyeOff size={12} /> Disable</> : <><Eye size={12} /> Enable</>}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showCreate && (
        <Modal title="Add Catalog Item" onClose={() => setShowCreate(false)}
          footer={
            <>
              <button onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
              <button form="create-cat-form" type="submit" disabled={createMut.isPending} className="btn-primary">
                {createMut.isPending ? 'Creating…' : 'Add Item'}
              </button>
            </>
          }>
          <form id="create-cat-form" onSubmit={handleSubmit(d => createMut.mutate(d))} className="space-y-4">
            <div>
              <label className="label">Service Name</label>
              <input className="input" {...register('serviceName', { required: true })} />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea className="textarea" rows={2} {...register('description')} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Category</label>
                <select className="select" {...register('category', { required: true })}>
                  <option value="">Select</option>
                  {['HARDWARE','SOFTWARE','ACCESS','NETWORK','OTHER'].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="label">SLA Hours</label>
                <input type="number" className="input" {...register('fulfilmentSLAHours', { valueAsNumber: true })} />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="approval" className="h-4 w-4 rounded border-gray-300" {...register('approvalRequired')} />
              <label htmlFor="approval" className="text-sm text-gray-700">Requires Approval</label>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
