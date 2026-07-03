import { Inbox } from 'lucide-react';

export default function EmptyState({ message = 'No records found.' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-gray-400 gap-3">
      <Inbox size={40} strokeWidth={1.2} />
      <p className="text-sm">{message}</p>
    </div>
  );
}
