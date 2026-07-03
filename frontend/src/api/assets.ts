import api from './axios';
import type { AssetRecord, SoftwareLicense, ConfigurationItem } from '../types';

export const getAllAssets = () => api.get<AssetRecord[]>('/assets').then(r => r.data);
export const getAssets = getAllAssets;
export const getAsset = (id: number) => api.get<AssetRecord>(`/assets/${id}`).then(r => r.data);
export const createAsset = (data: Partial<AssetRecord>) => api.post<AssetRecord>('/assets', data).then(r => r.data);
export const updateAsset = (id: number, data: Partial<AssetRecord>) => api.put<AssetRecord>(`/assets/${id}`, data).then(r => r.data);
export const deleteAsset = (id: number) => api.delete(`/assets/${id}`);
export const updateAssetStatus = (id: number, status: string) =>
  api.patch<AssetRecord>(`/assets/${id}/status?status=${status}`).then(r => r.data);
export const getExpiringWarranty = () => api.get<AssetRecord[]>('/assets/expiring-warranty').then(r => r.data);

export const getAllLicenses = () => api.get<SoftwareLicense[]>('/licenses').then(r => r.data);
export const getLicenses = getAllLicenses;
export const getLicense = (id: number) => api.get<SoftwareLicense>(`/licenses/${id}`).then(r => r.data);
export const createLicense = (data: Partial<SoftwareLicense>) => api.post<SoftwareLicense>('/licenses', data).then(r => r.data);
export const updateLicense = (id: number, data: Partial<SoftwareLicense>) => api.put<SoftwareLicense>(`/licenses/${id}`, data).then(r => r.data);
export const getExpiringLicenses = () => api.get<SoftwareLicense[]>('/licenses/expiring').then(r => r.data);

export const getAllCIs = () => api.get<ConfigurationItem[]>('/config-items').then(r => r.data);
export const getCIs = getAllCIs;
export const getCI = (id: number) => api.get<ConfigurationItem>(`/config-items/${id}`).then(r => r.data);
export const createCI = (data: Partial<ConfigurationItem>) => api.post<ConfigurationItem>('/config-items', data).then(r => r.data);
export const updateCI = (id: number, data: Partial<ConfigurationItem>) => api.put<ConfigurationItem>(`/config-items/${id}`, data).then(r => r.data);
