import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getCatalog, submitRequest } from '../../api/catalog';
import { PageSpinner } from '../../components/ui/Spinner';
import Modal from '../../components/ui/Modal';
import { Clock, CheckCircle, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';
import type { ServiceCatalogItem } from '../../types';

const catColors: Record<string, string> = {
  HARDWARE: 'bg-blue-50 text-blue-700', SOFTWARE: 'bg-purple-50 text-purple-700',
  ACCESS: 'bg-green-50 text-green-700', NETWORK: 'bg-orange-50 text-orange-700', OTHER: 'bg-gray-50 text-gray-700'
};

export default function ServiceCatalog() {
  const qc = useQueryClient();
  const [selected, setSelected] = useState<ServiceCatalogItem | null>(null);
  const [details, setDetails] = useState('');
  const [filter, setFilter] = useState('ALL');

  const { data: items = [], isLoading } = useQuery({ queryKey: ['catalog'], queryFn: getCatalog });

  const submitMut = useMutation({
    mutationFn: () => submitRequest({ catalogItemID: selected!.itemID, details }),
    onSuccess: (req) => {
      toast.success(`Request REQ-${req.requestID} submitted!`);
      setSelected(null);
      setDetails('');
      qc.invalidateQueries({ queryKey: ['my-requests'] });
    },
    onError: () => toast.error('Failed to submit request.'),
  });

  if (isLoading) return <PageSpinner />;

  const cats = ['ALL', ...Array.from(new Set(items.map(i => i.category)))];
  const filtered = filter === 'ALL' ? items : items.filter(i => i.category === filter);

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {cats.map(c => (
          <button key={c} onClick={() => setFilter(c)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === c ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
            {c}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(item => (
          <div key={item.itemID} className="card hover:shadow-md transition-shadow flex flex-col gap-3">
            <div className="flex items-start justify-between">
              <span className={`badge text-xs font-medium ${catColors[item.category]}`}>{item.category}</span>
              {item.approvalRequired && <span className="badge-yellow text-xs">Approval Required</span>}
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-sm">{item.serviceName}</h3>
              {item.description && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{item.description}</p>}
            </div>
            <div className="flex items-center gap-4 text-xs text-gray-400">
              {item.fulfilmentSLAHours && (
                <span className="flex items-center gap-1"><Clock size={12} />{item.fulfilmentSLAHours}h SLA</span>
              )}
              <span className="flex items-center gap-1"><CheckCircle size={12} />Active</span>
            </div>
            <button onClick={() => { setSelected(item); setDetails(''); }}
              className="btn-primary btn-sm justify-center mt-auto">
              <ShoppingCart size={13} /> Request
            </button>
          </div>
        ))}
      </div>

      {selected && (
        <Modal title={`Request: ${selected.serviceName}`} onClose={() => setSelected(null)}
          footer={
            <>
              <button onClick={() => setSelected(null)} className="btn-secondary">Cancel</button>
              <button onClick={() => submitMut.mutate()} disabled={submitMut.isPending} className="btn-primary">
                {submitMut.isPending ? 'Submitting…' : 'Submit Request'}
              </button>
            </>
          }>
          <div className="space-y-4">
            {selected.description && <p className="text-sm text-gray-600">{selected.description}</p>}
            <div className="bg-gray-50 rounded-lg p-3 grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-gray-400">Category</span><p className="font-medium">{selected.category}</p></div>
              <div><span className="text-gray-400">SLA</span><p className="font-medium">{selected.fulfilmentSLAHours ? `${selected.fulfilmentSLAHours}h` : 'N/A'}</p></div>
              <div><span className="text-gray-400">Approval</span><p className="font-medium">{selected.approvalRequired ? 'Required' : 'Not Required'}</p></div>
            </div>
            <div>
              <label className="label">Additional Details</label>
              <textarea className="textarea" rows={3} value={details}
                onChange={e => setDetails(e.target.value)}
                placeholder="Provide any additional information..." />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
