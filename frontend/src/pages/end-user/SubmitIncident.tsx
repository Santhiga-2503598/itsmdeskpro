import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { createIncident } from '../../api/incidents';
import { AlertTriangle } from 'lucide-react';

interface FormData {
  description: string;
  category: string;
  priority: string;
}

export default function SubmitIncident() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({ defaultValues: { priority: 'P3' } });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const inc = await createIncident(data);
      toast.success(`Incident INC-${inc.incidentID} logged successfully!`);
      navigate('/my-tickets');
    } catch {
      toast.error('Failed to submit incident.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
            <AlertTriangle size={20} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Report an Incident</h2>
            <p className="text-sm text-gray-500">Describe the issue and we'll assign it to the right team.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="form-group">
            <label className="label">Description <span className="text-red-500">*</span></label>
            <textarea
              rows={5}
              className="textarea"
              placeholder="Describe the issue in detail — what happened, when, what you were trying to do..."
              {...register('description', { required: 'Description is required', minLength: { value: 10, message: 'At least 10 characters' } })}
            />
            {errors.description && <p className="text-red-500 text-xs">{errors.description.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="label">Category <span className="text-red-500">*</span></label>
              <select className="select" {...register('category', { required: 'Category is required' })}>
                <option value="">Select category</option>
                {['HARDWARE','SOFTWARE','NETWORK','ACCESS','APPLICATION','OTHER'].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              {errors.category && <p className="text-red-500 text-xs">{errors.category.message}</p>}
            </div>

            <div className="form-group">
              <label className="label">Priority</label>
              <select className="select" {...register('priority')}>
                <option value="P1">P1 — Critical (4h SLA)</option>
                <option value="P2">P2 — High (8h SLA)</option>
                <option value="P3">P3 — Medium (24h SLA)</option>
                <option value="P4">P4 — Low (72h SLA)</option>
              </select>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 text-sm text-blue-700">
            <strong>SLA Guide:</strong> P1 = Critical system down · P2 = Major impact · P3 = Moderate impact · P4 = Minor issue
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
              {loading ? 'Submitting…' : 'Submit Incident'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
