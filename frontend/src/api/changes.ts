import api from './axios';
import type { ChangeRequest, CABReview, ChangeImplementation, ChangeStatus } from '../types';

export const getAllChanges = () => api.get<ChangeRequest[]>('/changes').then(r => r.data);
export const getChanges = getAllChanges;
export const getPendingCABChanges = () => api.get<ChangeRequest[]>('/changes/pending-cab').then(r => r.data);
export const getChange = (id: number) => api.get<ChangeRequest>(`/changes/${id}`).then(r => r.data);
export const getChangesByStatus = (status: ChangeStatus) => api.get<ChangeRequest[]>(`/changes/by-status?status=${status}`).then(r => r.data);
export const createChange = (data: Partial<ChangeRequest>) => api.post<ChangeRequest>('/changes', data).then(r => r.data);
export const submitForCAB = (id: number) => api.post<ChangeRequest>(`/changes/${id}/submit`).then(r => r.data);
export const submitForApproval = submitForCAB;
export const updateChangeStatus = (id: number, status: string) =>
  api.patch<ChangeRequest>(`/changes/${id}/status?status=${status}`).then(r => r.data);

export const getCABReviews = (changeID: number) => api.get<CABReview[]>(`/changes/${changeID}/cab-reviews`).then(r => r.data);
export const conductCABReview = (changeID: number, data: Partial<CABReview>) =>
  api.post<CABReview>(`/changes/${changeID}/cab-review`, data).then(r => r.data);
export const submitCABDecision = (changeID: number, data: { decision: string; comments?: string }) =>
  api.post<CABReview>(`/changes/${changeID}/cab-review`, data).then(r => r.data);

export const getImplementation = (changeID: number) => api.get<ChangeImplementation>(`/changes/${changeID}/implementation`).then(r => r.data);
export const recordImplementation = (changeID: number, data: Partial<ChangeImplementation>) =>
  api.post<ChangeImplementation>(`/changes/${changeID}/implementation`, data).then(r => r.data);
