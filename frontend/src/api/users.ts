import api from './axios';
import type { User, Role, UserStatus, AuditLog } from '../types';

export const getAllUsers = () => api.get<User[]>('/users').then(r => r.data);
export const getUsers = getAllUsers;
export const createUser = (data: { name: string; email: string; password: string; role: string; department?: string; phone?: string }) =>
  api.post<User>('/users', data).then(r => r.data);
export const getUser = (id: number) => api.get<User>(`/users/${id}`).then(r => r.data);
export const getUsersByRole = (role: Role) => api.get<User[]>(`/users/by-role?role=${role}`).then(r => r.data);
export const updateUserStatus = (id: number, status: string) =>
  api.patch<User>(`/users/${id}/status?status=${status}`).then(r => r.data);
export const updateUserRole = (id: number, role: Role) =>
  api.patch<User>(`/users/${id}/role?role=${role}`).then(r => r.data);
export const deleteUser = (id: number) => api.delete(`/users/${id}`);

export const getAuditLogs = () => api.get<AuditLog[]>('/audit-logs').then(r => r.data);
export const getAuditLogsByUser = (userID: number) => api.get<AuditLog[]>(`/audit-logs/user/${userID}`).then(r => r.data);
