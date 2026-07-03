import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAllLicenses, createLicense } from '../../api/assets';
import { LicenseStatusBadge } from '../../components/ui/Badge';
import { PageSpinner } from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import { format } from 'date-fns';

interface CreateForm { softwareName: string; licenseKey: string; licenseType: string; totalSeats: number; purchaseDate: string; expiryDate: string; vendor: string; }

export default function LicenseManager() {
  const qc = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const { register, handleSubmit, reset } = useForm<CreateForm>({ defaultValues: { licenseType: 'PERPETUAL', totalSeats: 1 } });

  const { data: licenses = [], isLoading } = useQuery({ queryKey: ['licenses'], queryFn: getAllLicenses });

  const createMut = useMutation({
    mutationFn: createLicense,
    onSuccess: () => { toast.success('License created.'); reset(); setShowCreate(false); qc.invalidateQueries({ queryKey: ['licenses'] }); },
    onError: () => toast.error('Failed to create license.'),
  });

  if (isLoading) return <PageSpinner />;

  return (
    <div className="space-y-4">
      <div className="page-header">
        <p className="text-sm text-gray-500">{licenses.length} licenses</p>
        <button onClick={() => setShowCreate(true)} className="btn-primary btn-sm"><Plus size={14} /> Add License</button>
      </div>

      <div className="card p-0 overflow-hidden">
        {licenses.length === 0 ? (
          <EmptyState message="No licenses found." />
        ) : (
          <table className="table-base">
            <thead>
              <tr><th>Software</th><th>Type</th><th>Seats (Used/Total)</th><th>Vendor</th><th>Expiry</th><th>Status</th></tr>
            </thead>
            <tbody>
              {licenses.map(lic => (
                <tr key={lic.licenseID}>
                  <td className="font-medium text-gray-800">{lic.softwareName}</td>
                  <td><span className="badge-gray text-xs">{lic.licenseType.replace('_',' ')}</span></td>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className="text-sm">{lic.usedSeats ?? 0} / {lic.totalSeats ?? '∞'}</span>
                      {lic.totalSeats && (
                        <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div className="h-full bg-primary-500 rounded-full" style={{ width: `${Math.min(100, ((lic.usedSeats ?? 0) / lic.totalSeats) * 100)}%` }} />
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="text-gray-600 text-sm">{lic.vendor ?? '—'}</td>
                  <td className="text-sm">{lic.expiryDate ? format(new Date(lic.expiryDate), 'dd MMM yyyy') : '—'}</td>
                  <td><LicenseStatusBadge status={lic.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showCreate && (
        <Modal title="Add Software License" onClose={() => setShowCreate(false)}
          footer={
            <>
              <button onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
              <button form="create-license-form" type="submit" disabled={createMut.isPending} className="btn-primary">
                {createMut.isPending ? 'Creating…' : 'Add License'}
              </button>
            </>
          }>
          <form id="create-license-form" onSubmit={handleSubmit(d => createMut.mutate(d))} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Software Name</label>
                <input className="input" {...register('softwareName', { required: true })} />
              </div>
              <div>
                <label className="label">Vendor</label>
                <input className="input" {...register('vendor')} />
              </div>
              <div>
                <label className="label">License Type</label>
                <select className="select" {...register('licenseType')}>
                  {['PERPETUAL','SUBSCRIPTION','OEM','VOLUME','TRIAL'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Total Seats</label>
                <input type="number" min="1" className="input" {...register('totalSeats', { valueAsNumber: true })} />
              </div>
              <div>
                <label className="label">License Key</label>
                <input className="input font-mono text-xs" {...register('licenseKey')} />
              </div>
              <div>
                <label className="label">Purchase Date</label>
                <input type="date" className="input" {...register('purchaseDate')} />
              </div>
              <div>
                <label className="label">Expiry Date</label>
                <input type="date" className="input" {...register('expiryDate')} />
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
