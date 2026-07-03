import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { AuthUser, Role } from '../types';

interface AuthContextType {
  user: AuthUser | null;
  login: (user: AuthUser) => void;
  logout: () => void;
  hasRole: (...roles: Role[]) => boolean;
  isSupport: () => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const stored = localStorage.getItem('itsm_auth');
    return stored ? JSON.parse(stored) : null;
  });

  const login = (u: AuthUser) => {
    localStorage.setItem('itsm_auth', JSON.stringify(u));
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem('itsm_auth');
    setUser(null);
  };

  const hasRole = (...roles: Role[]) => !!user && roles.includes(user.role);

  const isSupport = () => hasRole('L1_SUPPORT', 'L2_SUPPORT', 'L3_SUPPORT', 'ADMIN');

  return (
    <AuthContext.Provider value={{ user, login, logout, hasRole, isSupport }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
