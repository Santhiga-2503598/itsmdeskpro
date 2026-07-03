import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getIncident, getNotes, addNote, updateIncidentStatus, escalateIncident, assignIncident } from '../../api/incidents';
import { PriorityBadge, IncidentStatusBadge } from '../../components/ui/Badge';
import { PageSpinner } from '../../components/ui/Spinner';
import { ArrowLeft, Send, ArrowUp, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { format, formatDistanceToNow } from 'date-fns';
import { useAuth } from '../../contexts/AuthContext';

export default function IncidentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user } = useAuth();
  const incID = Number(id);
  const [noteText, setNoteText] = useState('');
  const [noteType, setNoteType] = useState('WORK_NOTE');

  const { data: incident, isLoading } = useQuery({ queryKey: ['incident', incID], queryFn: () => getIncident(incID) });
  const { data: notes = [] } = useQuery({ queryKey: ['notes', incID], queryFn: () => getNotes(incID) });

  const noteMut = useMutation({
    mutationFn: () => addNote(incID, { noteText, noteType }),
    onSuccess: () => { toast.success('Note added.'); setNoteText(''); qc.invalidateQueries({ queryKey: ['notes', incID] }); },
  });

  const statusMut = useMutation({
    mutationFn: (status: string) => updateIncidentStatus(incID, status),
    onSuccess: () => { toast.success('Status updated.'); qc.invalidateQueries({ queryKey: ['incident', incID] }); },
  });

  const escalateMut = useMutation({
    mutationFn: () => escalateIncident(incID),
    onSuccess: () => { toast.success('Incident escalated.'); qc.invalidateQueries({ queryKey: ['incident', incID] }); },
  });

  const assignSelfMut = useMutation({
    mutationFn: () => assignIncident(incID, { assignedToID: user!.userID }),
    onSuccess: () => { toast.success('Assigned to you.'); qc.invalidateQueries({ queryKey: ['incident', incID] }); },
  });

  if (isLoading || !incident) return <PageSpinner />;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft size={16} /> Back to Queue
      </button>

      <div className="card">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <p className="text-xs text-gray-400 mb-1">INC-{incident.incidentID}</p>
            <h2 className="text-base font-semibold text-gray-900">{incident.description}</h2>
          </div>
          <div className="flex gap-2 shrink-0 flex-wrap justify-end">
            <PriorityBadge priority={incident.priority} />
            <IncidentStatusBadge status={incident.status} />
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm mb-5">
          {[
            ['Category', incident.category],
            ['Logged', format(new Date(incident.loggedDate), 'dd MMM HH:mm')],
            ['SLA Due', incident.slaDueDate ? format(new Date(incident.slaDueDate), 'dd MMM HH:mm') : '—'],
            ['Assigned To', incident.assignedTo?.name ?? 'Unassigned'],
          ].map(([label, val]) => (
            <div key={label}><p className="text-gray-400 text-xs">{label}</p><p className="font-medium mt-0.5">{val}</p></div>
          ))}
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-100">
          {!incident.assignedTo && (
            <button onClick={() => assignSelfMut.mutate()} className="btn-primary btn-sm"><User size={14} /> Assign to me</button>
          )}
          {incident.status === 'OPEN' && (
            <button onClick={() => statusMut.mutate('IN_PROGRESS')} className="btn-primary btn-sm">Start Working</button>
          )}
          {incident.status === 'IN_PROGRESS' && (
            <>
              <button onClick={() => statusMut.mutate('RESOLVED')} className="btn-success btn-sm">Mark Resolved</button>
              <button onClick={() => statusMut.mutate('PENDING')} className="btn-secondary btn-sm">Set Pending</button>
              <button onClick={() => escalateMut.mutate()} className="btn-danger btn-sm"><ArrowUp size={14} /> Escalate</button>
            </>
          )}
          {incident.status === 'RESOLVED' && (
            <button onClick={() => statusMut.mutate('CLOSED')} className="btn-secondary btn-sm">Close</button>
          )}
        </div>
      </div>

      {/* Notes */}
      <div className="card">
        <h3 className="section-title">Activity Log ({notes.length})</h3>
        <div className="space-y-3 mb-5">
          {notes.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-3">No notes yet.</p>
          ) : notes.map(note => (
            <div key={note.noteID} className="flex gap-3">
              <div className="h-7 w-7 rounded-full bg-gray-100 flex items-center justify-center shrink-0 text-xs font-bold text-gray-500">{note.authorID}</div>
              <div className="flex-1 bg-gray-50 rounded-xl p-3">
                <div className="flex gap-2 mb-1">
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

        {/* Add note */}
        <div className="border-t border-gray-100 pt-4 space-y-2">
          <div className="flex gap-2">
            <select className="select py-1 text-sm h-8" value={noteType} onChange={e => setNoteType(e.target.value)}>
              <option value="WORK_NOTE">Work Note (Internal)</option>
              <option value="PUBLIC_UPDATE">Public Update</option>
              <option value="ESCALATION">Escalation Note</option>
            </select>
          </div>
          <div className="flex gap-2">
            <textarea className="textarea flex-1" rows={2} placeholder="Add a note..." value={noteText} onChange={e => setNoteText(e.target.value)} />
            <button onClick={() => noteMut.mutate()} disabled={!noteText.trim() || noteMut.isPending}
              className="btn-primary btn-sm self-end">
              <Send size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
