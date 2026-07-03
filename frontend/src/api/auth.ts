import api from './axios';
import type { AuthUser } from '../types';

export const login = (email: string, password: string) =>
  api.post<AuthUser>('/auth/login', { email, password }).then(r => r.data);

export const register = (data: { name: string; email: string; password: string; role: string; phone?: string }) =>
  api.post<AuthUser>('/auth/register', data).then(r => r.data);
