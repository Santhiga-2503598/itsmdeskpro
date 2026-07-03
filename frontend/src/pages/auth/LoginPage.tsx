import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Eye, EyeOff } from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { login as loginApi } from '../../api/auth';
import { useAuth } from '../../contexts/AuthContext';

interface FormData { email: string; password: string }

const DEMO_USERS = [
  { role: 'ADMIN',          email: 'admin@itsm.com',    password: 'Admin@123',  color: 'bg-red-50 text-red-700 border-red-200' },
  { role: 'END_USER',       email: 'alice@itsm.com',    password: 'Alice@123',  color: 'bg-blue-50 text-blue-700 border-blue-200' },
  { role: 'L1_SUPPORT',     email: 'bob.l1@itsm.com',   password: 'Bob@123',    color: 'bg-green-50 text-green-700 border-green-200' },
  { role: 'L2_SUPPORT',     email: 'carol.l2@itsm.com', password: 'Carol@123',  color: 'bg-purple-50 text-purple-700 border-purple-200' },
  { role: 'L3_SUPPORT',     email: 'dave.l3@itsm.com',  password: 'Dave@123',   color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  { role: 'CHANGE_MANAGER', email: 'eve.cm@itsm.com',   password: 'Eve@123',    color: 'bg-orange-50 text-orange-700 border-orange-200' },
  { role: 'ASSET_MANAGER',  email: 'frank.am@itsm.com', password: 'Frank@123',  color: 'bg-teal-50 text-teal-700 border-teal-200' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>();

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const user = await loginApi(data.email, data.password);
      login(user);
      toast.success(`Welcome, ${user.name}!`);
      navigate('/dashboard');
    } catch {
      toast.error('Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email: string, password: string) => {
    setValue('email', email);
    setValue('password', password);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 text-white">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center">
            <Shield size={20} className="text-white" />
          </div>
          <span className="text-xl font-bold">ITSMDeskPro</span>
        </div>
        <div>
          <h1 className="text-4xl font-bold mb-4 leading-tight">
            IT Service Management<br />& Help Desk Platform
          </h1>
          <p className="text-primary-200 text-lg">
            Manage incidents, changes, assets, and service requests — all in one place.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-4">
            {[
              ['Incident Mgmt', 'Log, triage & resolve'],
              ['Change Mgmt', 'CAB review & approvals'],
              ['Asset / CMDB', 'Hardware & software tracking'],
              ['SLA Monitoring', 'Real-time compliance'],
            ].map(([t, d]) => (
              <div key={t} className="bg-white/10 rounded-xl p-4">
                <p className="font-semibold text-sm">{t}</p>
                <p className="text-primary-300 text-xs mt-1">{d}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="text-primary-300 text-sm">© 2024 ITSMDeskPro · v1.0.0</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <div className="flex items-center gap-2 mb-6 lg:hidden">
              <Shield size={22} className="text-primary-600" />
              <span className="font-bold text-gray-900">ITSMDeskPro</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Sign in</h2>
            <p className="text-gray-500 text-sm mb-6">Enter your credentials to access the platform</p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="label">Email address</label>
                <input
                  type="email"
                  className="input"
                  placeholder="you@itsm.com"
                  {...register('email', { required: 'Email is required' })}
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
              </div>
              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <input
                    type={showPwd ? 'text' : 'password'}
                    className="input pr-10"
                    placeholder="••••••••"
                    {...register('password', { required: 'Password is required' })}
                  />
                  <button type="button" onClick={() => setShowPwd(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5 mt-2">
                {loading ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            {/* Demo quick-login */}
            <div className="mt-6">
              <p className="text-xs font-medium text-gray-400 mb-3 text-center uppercase tracking-wide">Quick Demo Login</p>
              <div className="grid grid-cols-2 gap-2">
                {DEMO_USERS.map(u => (
                  <button key={u.role} onClick={() => fillDemo(u.email, u.password)}
                    className={`text-left px-3 py-2 rounded-lg border text-xs font-medium transition-opacity hover:opacity-80 ${u.color}`}>
                    <p className="font-semibold">{u.role.replace('_', ' ')}</p>
                    <p className="opacity-70 truncate">{u.email}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
