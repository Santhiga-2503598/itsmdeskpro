import api from './axios';
import type { Incident, IncidentNote, SatisfactionScore, IncidentStatus } from '../types';

export const getIncidents = () => api.get<Incident[]>('/incidents').then(r => r.data);
export const getMyIncidents = () => api.get<Incident[]>('/incidents/my').then(r => r.data);
export const getAssignedIncidents = () => api.get<Incident[]>('/incidents/assigned').then(r => r.data);
export const getIncidentsByStatus = (status: IncidentStatus) => api.get<Incident[]>(`/incidents/by-status?status=${status}`).then(r => r.data);
export const getIncident = (id: number) => api.get<Incident>(`/incidents/${id}`).then(r => r.data);

export const createIncident = (data: { description: string; category: string; priority?: string }) =>
  api.post<Incident>('/incidents', data).then(r => r.data);

export const assignIncident = (id: number, data: { assignedToID: number; teamID?: number }) =>
  api.patch<Incident>(`/incidents/${id}/assign?assignedToID=${data.assignedToID}${data.teamID ? `&teamID=${data.teamID}` : ''}`).then(r => r.data);

export const escalateIncident = (id: number, data?: { assignedToID?: number; reason?: string }) =>
  api.post<Incident>(`/incidents/${id}/escalate`, data ?? {}).then(r => r.data);

export const updateIncidentStatus = (id: number, status: string) =>
  api.patch<Incident>(`/incidents/${id}/status?status=${status}`).then(r => r.data);

export const getAllIncidents = () => api.get<Incident[]>('/incidents').then(r => r.data);

export const resolveIncident = (id: number, resolutionNote?: string) =>
  api.post<Incident>(`/incidents/${id}/resolve`, { resolutionNote }).then(r => r.data);

export const closeIncident = (id: number) => api.post<Incident>(`/incidents/${id}/close`).then(r => r.data);
export const reopenIncident = (id: number) => api.post<Incident>(`/incidents/${id}/reopen`).then(r => r.data);

export const getNotes = (id: number) => api.get<IncidentNote[]>(`/incidents/${id}/notes`).then(r => r.data);
export const addNote = (id: number, data: { noteText: string; noteType: string }) =>
  api.post<IncidentNote>(`/incidents/${id}/notes`, data).then(r => r.data);

export const submitSatisfaction = (id: number, data: { rating: number; feedback?: string }) =>
  api.post<SatisfactionScore>(`/incidents/${id}/satisfaction`, data).then(r => r.data);
