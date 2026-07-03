import api from './axios';
import type { ProblemRecord, KnownError, ProblemStatus } from '../types';

export const getAllProblems = () => api.get<ProblemRecord[]>('/problems').then(r => r.data);
export const getProblems = getAllProblems;
export const getProblem = (id: number) => api.get<ProblemRecord>(`/problems/${id}`).then(r => r.data);
export const createProblem = (data: Partial<ProblemRecord>) => api.post<ProblemRecord>('/problems', data).then(r => r.data);
export const updateProblem = (id: number, data: Partial<ProblemRecord>) => api.put<ProblemRecord>(`/problems/${id}`, data).then(r => r.data);
export const updateProblemStatus = (id: number, status: string, rootCause?: string) =>
  api.patch<ProblemRecord>(`/problems/${id}/status?status=${status}`, { rootCause }).then(r => r.data);

export const linkIncident = (problemID: number, incidentID: number) =>
  api.post(`/problems/${problemID}/link-incident?incidentID=${incidentID}`).then(r => r.data);

export const getAllKnownErrors = () => api.get<KnownError[]>('/known-errors').then(r => r.data);
export const getKnownErrors = getAllKnownErrors;
export const getKnownError = (id: number) => api.get<KnownError>(`/known-errors/${id}`).then(r => r.data);
export const getKnownErrorsByProblem = (problemID: number) => api.get<KnownError[]>(`/problems/${problemID}/known-errors`).then(r => r.data);
export const createKnownError = (problemID: number, data: { workaround?: string; solution?: string }) =>
  api.post<KnownError>(`/problems/${problemID}/known-error`, data).then(r => r.data);
export const updateKnownError = (id: number, data: Partial<KnownError>) => api.put<KnownError>(`/known-errors/${id}`, data).then(r => r.data);
