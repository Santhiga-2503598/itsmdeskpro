import api from './axios';
import type { ServiceCatalogItem, ServiceRequest, ServiceRequestStatus } from '../types';

export const getCatalog = () => api.get<ServiceCatalogItem[]>('/catalog').then(r => r.data);
export const getCatalogItem = (id: number) => api.get<ServiceCatalogItem>(`/catalog/${id}`).then(r => r.data);
export const createCatalogItem = (data: Partial<ServiceCatalogItem>) => api.post<ServiceCatalogItem>('/catalog', data).then(r => r.data);
export const updateCatalogItem = (id: number, data: Partial<ServiceCatalogItem>) => api.put<ServiceCatalogItem>(`/catalog/${id}`, data).then(r => r.data);
export const deleteCatalogItem = (id: number) => api.delete(`/catalog/${id}`);
export const toggleCatalogItem = (id: number) =>
  api.patch<ServiceCatalogItem>(`/catalog/${id}/toggle`).then(r => r.data);

export const submitRequest = (data: { catalogItemID: number; details?: string }) =>
  api.post<ServiceRequest>('/requests', data).then(r => r.data);
export const getMyRequests = () => api.get<ServiceRequest[]>('/requests/my').then(r => r.data);
export const getAllRequests = () => api.get<ServiceRequest[]>('/requests').then(r => r.data);
export const getRequest = (id: number) => api.get<ServiceRequest>(`/requests/${id}`).then(r => r.data);
export const updateRequestStatus = (id: number, status: ServiceRequestStatus, assignedToID?: number) =>
  api.patch<ServiceRequest>(`/requests/${id}/status?status=${status}${assignedToID ? `&assignedToID=${assignedToID}` : ''}`).then(r => r.data);
