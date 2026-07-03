import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAllUsers, createUser, updateUserStatus } from '../../api/users';
import { PageSpinner } from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, UserCheck, UserX } from 'lucide-react';

const ROLE_COLORS: Record<string, string> = {
  ADMIN: 'bg-red-100 text-red-700', END_USER: 'bg-blue-100 text-blue-700',
  L1_SUPPORT: 'bg-green-100 text-green-700', L2_SUPPORT: 'bg-purple-100 text-purple-700',
  L3_SUPPORT: 'bg-indigo-100 text-indigo-700', CHANGE_MANAGER: 'bg-orange-100 text-orange-700',
  ASSET_MANAGER: 'bg-teal-100 text-teal-700',
};

interface CreateForm { name: string; email: string; password: string; role: string; department: string; phone: string; }

export default function UserManagement() {
  const qc = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateForm>({ defaultValues: { role: 'END_USER' } });

  const { data: users = [], isLoading } = useQuery({ queryKey: ['users'], queryFn: getAllUsers });

  const createMut = useMutation({
    mutationFn: createUser,
    onSuccess: () => { toast.success('User created.'); reset(); setShowCreate(false); qc.invalidateQueries({ queryKey: ['users'] }); },
    onError: () => toast.error('Failed to create user. Email may already exist.'),
  });

  const statusMut = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => updateUserStatus(id, status),
    onSuccess: () => { toast.success('User status updated.'); qc.invalidateQueries({ queryKey: ['users'] }); },
  });

  if (isLoading) return <PageSpinner />;

  return (
    <div className="space-y-4">
      <div className="page-header">
        <p className="text-sm text-gray-500">{users.length} users</p>
        <button onClick={() => setShowCreate(true)} className="btn-primary btn-sm"><Plus size={14} /> Add User</button>
      </div>

      <div className="card p-0 overflow-hidden">
        {users.length === 0 ? (
          <EmptyState message="No users found." />
        ) : (
          <table className="table-base">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Role</th><th>Department</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.userID}>
                  <td className="font-medium text-gray-800">{u.name}</td>
                  <td className="text-gray-600 text-sm">{u.email}</td>
                  <td><span className={`text-xs px-2 py-1 rounded-full font-medium ${ROLE_COLORS[u.role] ?? 'bg-gray-100 text-gray-600'}`}>{u.role.replace('_',' ')}</span></td>
                  <td className="text-gray-500 text-sm">{u.department ?? '—'}</td>
                  <td><span className={`badge text-xs ${u.status === 'ACTIVE' ? 'badge-green' : 'badge-red'}`}>{u.status}</span></td>
                  <td>
                    {u.status === 'ACTIVE' ? (
                      <button onClick={() => statusMut.mutate({ id: u.userID, status: 'INACTIVE' })} className="btn-danger btn-sm">
                        <UserX size={12} /> Deactivate
                      </button>
                    ) : (
                      <button onClick={() => statusMut.mutate({ id: u.userID, status: 'ACTIVE' })} className="btn-success btn-sm">
                        <UserCheck size={12} /> Activate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showCreate && (
        <Modal title="Create New User" onClose={() => setShowCreate(false)}
          footer={
            <>
              <button onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
              <button form="create-user-form" type="submit" disabled={createMut.isPending} className="btn-primary">
                {createMut.isPending ? 'Creating…' : 'Create User'}
              </button>
            </>
          }>
          <form id="create-user-form" onSubmit={handleSubmit(d => createMut.mutate(d))} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Full Name <span className="text-red-500">*</span></label>
                <input className="input" {...register('name', { required: true })} />
              </div>
              <div>
                <label className="label">Email <span className="text-red-500">*</span></label>
                <input type="email" className="input" {...register('email', { required: true })} />
              </div>
              <div>
                <label className="label">Password <span className="text-red-500">*</span></label>
                <input type="password" className="input" {...register('password', { required: true, minLength: 6 })} />
                {errors.password && <p className="text-red-500 text-xs">Min 6 characters</p>}
              </div>
              <div>
                <label className="label">Role</label>
                <select className="select" {...register('role')}>
                  {['END_USER','L1_SUPPORT','L2_SUPPORT','L3_SUPPORT','CHANGE_MANAGER','ASSET_MANAGER','ADMIN'].map(r => (
                    <option key={r} value={r}>{r.replace('_',' ')}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Department</label>
                <input className="input" {...register('department')} />
              </div>
              <div>
                <label className="label">Phone</label>
                <input className="input" {...register('phone')} />
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
