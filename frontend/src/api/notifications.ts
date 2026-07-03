import api from './axios';
import type { Notification } from '../types';

export const getNotifications = () => api.get<Notification[]>('/notifications').then(r => r.data);
export const getUnreadCount = () => api.get<{ unreadCount: number }>('/notifications/unread-count').then(r => r.data);
export const markRead = (id: number) => api.patch<Notification>(`/notifications/${id}/read`).then(r => r.data);
export const markNotificationRead = markRead;
export const dismiss = (id: number) => api.patch<Notification>(`/notifications/${id}/dismiss`).then(r => r.data);
export const markAllRead = () => api.patch('/notifications/mark-all-read').then(r => r.data);
