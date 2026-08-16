import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { api, setAuthToken, removeAuthToken, getAuthToken } from '../lib/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<void>;
  register: (userData: { name: string; email: string; password?: string; role?: string; title?: string; team?: string }) => Promise<void>;
  loginAsDemo: (role: 'admin' | 'manager' | 'sales') => Promise<void>;
  logout: () => void;
  updateUserProfile: (profile: Partial<User>) => Promise<void>;
  isSuperAdmin: boolean;
  isManager: boolean;
  isSalesRep: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const DEMO_ACCOUNTS = [
  {
    role: 'super_admin' as const,
    key: 'admin' as const,
    name: 'Eleanor Vance (VP of Sales / Admin)',
    email: 'admin@leadpilot.ai',
    badge: 'Super Admin',
    desc: 'Full system control, team access, audit logs, AI configuration'
  },
  {
    role: 'sales_manager' as const,
    key: 'manager' as const,
    name: 'Marcus Chen (Sales Manager)',
    email: 'manager@leadpilot.ai',
    badge: 'Sales Manager',
    desc: 'Team pipeline, rep leaderboard, lead reassignment, strategy'
  },
  {
    role: 'sales_rep' as const,
    key: 'sales' as const,
    name: 'Sarah Jenkins (Senior AE)',
    email: 'sales@leadpilot.ai',
    badge: 'Sales Representative',
    desc: 'Assigned accounts, AI message composer, follow-up execution'
  }
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function checkAuth() {
      const token = getAuthToken();
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const res = await api.getMe();
        setUser(res.user);
      } catch (err) {
        console.warn('Auth validation failed, resetting token', err);
        removeAuthToken();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    checkAuth();
  }, []);

  const login = async (email: string, password = 'password123') => {
    setIsLoading(true);
    try {
      const res = await api.login({ email, password });
      setAuthToken(res.token);
      setUser(res.user);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: { name: string; email: string; password?: string; role?: string; title?: string; team?: string }) => {
    setIsLoading(true);
    try {
      const res = await api.register(userData);
      setAuthToken(res.token);
      setUser(res.user);
    } finally {
      setIsLoading(false);
    }
  };

  const loginAsDemo = async (roleKey: 'admin' | 'manager' | 'sales') => {
    const demo = DEMO_ACCOUNTS.find(d => d.key === roleKey);
    if (!demo) return;
    await login(demo.email, 'password123');
  };

  const logout = () => {
    removeAuthToken();
    setUser(null);
  };

  const updateUserProfile = async (profile: Partial<User>) => {
    if (!user) return;
    const res = await api.updateProfile(profile);
    setUser(res.user);
  };

  const isSuperAdmin = user?.role === 'super_admin';
  const isManager = user?.role === 'sales_manager' || isSuperAdmin;
  const isSalesRep = user?.role === 'sales_rep';

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        loginAsDemo,
        logout,
        updateUserProfile,
        isSuperAdmin,
        isManager,
        isSalesRep
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
