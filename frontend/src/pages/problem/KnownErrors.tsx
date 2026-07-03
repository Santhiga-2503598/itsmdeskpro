import { useQuery } from '@tanstack/react-query';
import { getAllKnownErrors } from '../../api/problems';
import { PageSpinner } from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import { format } from 'date-fns';

export default function KnownErrors() {
  const { data: errors = [], isLoading } = useQuery({ queryKey: ['known-errors'], queryFn: getAllKnownErrors });
  if (isLoading) return <PageSpinner />;

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500">{errors.length} known error{errors.length !== 1 ? 's' : ''}</p>
      <div className="card p-0 overflow-hidden">
        {errors.length === 0 ? (
          <EmptyState message="No known errors on record." />
        ) : (
          <table className="table-base">
            <thead>
              <tr><th>ID</th><th>Problem</th><th>Workaround</th><th>Solution</th><th>Status</th><th>Created</th></tr>
            </thead>
            <tbody>
              {errors.map(ke => (
                <tr key={ke.keID}>
                  <td className="font-medium text-primary-600">KE-{ke.keID}</td>
                  <td>PRB-{ke.problemID}</td>
                  <td className="max-w-xs"><p className="truncate text-sm text-gray-700">{ke.workaround ?? '—'}</p></td>
                  <td className="max-w-xs"><p className="truncate text-sm text-gray-700">{ke.permanentSolution ?? '—'}</p></td>
                  <td><span className={`badge text-xs ${ke.status === 'RESOLVED' ? 'badge-green' : 'badge-yellow'}`}>{ke.status}</span></td>
                  <td className="text-gray-400 text-xs whitespace-nowrap">{format(new Date(ke.identifiedDate), 'dd MMM yyyy')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
