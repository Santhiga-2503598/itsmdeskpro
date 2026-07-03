import api from './axios';
import type { ITSMReport, ReportScope } from '../types';

export const generateReport = (scope: ReportScope, scopeValue?: string) =>
  api.post<ITSMReport>(`/reports/generate?scope=${scope}${scopeValue ? `&scopeValue=${scopeValue}` : ''}`).then(r => r.data);
export const getReports = () => api.get<ITSMReport[]>('/reports').then(r => r.data);
export const getReport = (id: number) => api.get<ITSMReport>(`/reports/${id}`).then(r => r.data);
