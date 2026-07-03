import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getIncident, getNotes, submitSatisfaction, reopenIncident } from '../../api/incidents';
import { PriorityBadge, IncidentStatusBadge } from '../../components/ui/Badge';
import { PageSpinner } from '../../components/ui/Spinner';
import Modal from '../../components/ui/Modal';
import { Star, ArrowLeft, MessageSquare, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDistanceToNow, format } from 'date-fns';

export default function TicketDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [showRating, setShowRating] = useState(false);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const incID = Number(id);

  const { data: incident, isLoading } = useQuery({ queryKey: ['incident', incID], queryFn: () => getIncident(incID) });
  const { data: notes = [] } = useQuery({ queryKey: ['notes', incID], queryFn: () => getNotes(incID) });

  const satisfactionMut = useMutation({
    mutationFn: () => submitSatisfaction(incID, { rating, feedback }),
    onSuccess: () => { toast.success('Thank you for your feedback!'); setShowRating(false); qc.invalidateQueries({ queryKey: ['my-incidents'] }); },
    onError: () => toast.error('Already submitted or incident not resolved.'),
  });

  const reopenMut = useMutation({
    mutationFn: () => reopenIncident(incID),
    onSuccess: () => { toast.success('Incident reopened.'); qc.invalidateQueries({ queryKey: ['incident', incID] }); },
  });

  if (isLoading || !incident) return <PageSpinner />;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft size={16} /> Back
      </button>

      {/* Header card */}
      <div className="card">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <p className="text-xs text-gray-400 mb-1">INC-{incident.incidentID}</p>
            <h2 className="text-base font-semibold text-gray-900">{incident.description}</h2>
          </div>
          <div className="flex gap-2 shrink-0">
            <PriorityBadge priority={incident.priority} />
            <IncidentStatusBadge status={incident.status} />
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          {[
            ['Category', incident.category],
            ['Logged', format(new Date(incident.loggedDate), 'dd MMM yyyy HH:mm')],
            ['SLA Due', incident.slaDueDate ? format(new Date(incident.slaDueDate), 'dd MMM yyyy HH:mm') : '—'],
            ['Resolved', incident.resolutionDate ? format(new Date(incident.resolutionDate), 'dd MMM yyyy HH:mm') : '—'],
          ].map(([label, val]) => (
            <div key={label}>
              <p className="text-gray-400 text-xs">{label}</p>
              <p className="font-medium text-gray-800 mt-0.5">{val}</p>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-5 pt-4 border-t border-gray-100">
          {(incident.status === 'RESOLVED' || incident.status === 'CLOSED') && (
            <button onClick={() => setShowRating(true)} className="btn-primary btn-sm">
              <Star size={14} /> Rate this incident
            </button>
          )}
          {incident.status === 'RESOLVED' && (
            <button onClick={() => reopenMut.mutate()} className="btn-secondary btn-sm">
              <RefreshCw size={14} /> Reopen
            </button>
          )}
        </div>
      </div>

      {/* Notes timeline */}
      <div className="card">
        <h3 className="section-title flex items-center gap-2"><MessageSquare size={16} /> Activity ({notes.length})</h3>
        {notes.length === 0 ? (
          <p className="text-sm text-gray-400 py-4 text-center">No notes yet.</p>
        ) : (
          <div className="space-y-4">
            {notes.map(note => (
              <div key={note.noteID} className="flex gap-3">
                <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center shrink-0 text-xs font-bold text-gray-500">
                  {note.authorID}
                </div>
                <div className="flex-1 bg-gray-50 rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`badge text-xs ${note.noteType === 'ESCALATION' ? 'badge-red' : note.noteType === 'PUBLIC_UPDATE' ? 'badge-blue' : 'badge-gray'}`}>
                      {note.noteType.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-gray-400">{formatDistanceToNow(new Date(note.createdDate), { addSuffix: true })}</span>
                  </div>
                  <p className="text-sm text-gray-700">{note.noteText}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Satisfaction modal */}
      {showRating && (
        <Modal title="Rate Your Experience" onClose={() => setShowRating(false)}
          footer={
            <>
              <button onClick={() => setShowRating(false)} className="btn-secondary">Cancel</button>
              <button onClick={() => satisfactionMut.mutate()} disabled={rating === 0} className="btn-primary">Submit Rating</button>
            </>
          }>
          <div className="space-y-4">
            <p className="text-sm text-gray-600">How satisfied are you with the resolution of INC-{incID}?</p>
            <div className="flex gap-2 justify-center">
              {[1,2,3,4,5].map(n => (
                <button key={n} onClick={() => setRating(n)}
                  className={`h-10 w-10 rounded-full border-2 text-xl transition-all ${n <= rating ? 'border-yellow-400 bg-yellow-50 text-yellow-500' : 'border-gray-200 text-gray-300'}`}>
                  ★
                </button>
              ))}
            </div>
            <p className="text-center text-sm text-gray-500">
              {['','Very Dissatisfied','Dissatisfied','Neutral','Satisfied','Very Satisfied'][rating]}
            </p>
            <textarea className="textarea" rows={3} placeholder="Optional feedback..." value={feedback} onChange={e => setFeedback(e.target.value)} />
          </div>
        </Modal>
      )}
    </div>
  );
}
