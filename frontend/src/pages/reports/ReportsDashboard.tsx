import { useQuery } from '@tanstack/react-query';
import { getReports } from '../../api/reports';
import { PageSpinner } from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import StatCard from '../../components/ui/StatCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { BarChart2, TrendingUp, Clock, Star } from 'lucide-react';

const COLORS = ['#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6'];

export default function ReportsDashboard() {
  const { data: reports = [], isLoading } = useQuery({ queryKey: ['reports'], queryFn: getReports });
  if (isLoading) return <PageSpinner />;

  // Build summary numbers from latest report if available
  const latest = reports[0];
  const metricData = latest ? [
    { name: 'Total Incidents', value: latest.totalIncidents ?? 0 },
    { name: 'Resolved', value: latest.resolvedIncidents ?? 0 },
    { name: 'SLA Breached', value: latest.slaBreachedCount ?? 0 },
    { name: 'Changes', value: latest.totalChanges ?? 0 },
  ] : [];

  const priorityData = latest?.incidentsByPriority
    ? Object.entries(latest.incidentsByPriority).map(([k, v]) => ({ name: k, value: v as number }))
    : [];

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      {latest && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Incidents"     value={latest.totalIncidents ?? 0}    icon={<BarChart2 size={20} />}   color="blue" />
          <StatCard label="Resolved Incidents"  value={latest.resolvedIncidents ?? 0} icon={<TrendingUp size={20} />}  color="green" />
          <StatCard label="SLA Breached"        value={latest.slaBreachedCount ?? 0}  icon={<Clock size={20} />}       color="red" />
          <StatCard label="Avg Satisfaction"    value={latest.avgSatisfactionScore != null ? `${latest.avgSatisfactionScore.toFixed(1)}/5` : '—'} icon={<Star size={20} />} color="yellow" />
        </div>
      )}

      {reports.length === 0 ? (
        <EmptyState message="No reports generated yet." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Bar chart */}
          <div className="card">
            <h3 className="section-title">Report Summary</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={metricData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pie chart */}
          {priorityData.length > 0 && (
            <div className="card">
              <h3 className="section-title">Incidents by Priority</h3>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={priorityData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                    {priorityData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* Reports table */}
      <div className="card p-0 overflow-hidden">
        <table className="table-base">
          <thead>
            <tr><th>ID</th><th>Scope</th><th>Period</th><th>Total Incidents</th><th>Resolved</th><th>SLA Breaches</th><th>Generated</th></tr>
          </thead>
          <tbody>
            {reports.map(r => (
              <tr key={r.reportID}>
                <td className="font-medium text-primary-600">RPT-{r.reportID}</td>
                <td><span className="badge-blue text-xs">{r.scope}</span></td>
                <td className="text-sm text-gray-600">{r.reportPeriod}</td>
                <td>{r.totalIncidents ?? '—'}</td>
                <td>{r.resolvedIncidents ?? '—'}</td>
                <td>{r.slaBreachedCount != null ? <span className={`font-medium ${r.slaBreachedCount > 0 ? 'text-red-600' : 'text-green-600'}`}>{r.slaBreachedCount}</span> : '—'}</td>
                <td className="text-xs text-gray-400">{r.generatedDate ? new Date(r.generatedDate).toLocaleDateString() : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
