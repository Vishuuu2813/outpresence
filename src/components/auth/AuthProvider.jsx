'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, authToken } from '@/lib/client/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);

  const applySession = useCallback((data) => {
    authToken.set(data.token);
    setUser(data.user);
    setBusinesses(data.businesses || []);
    return data.user;
  }, []);

  const refresh = useCallback(async () => {
    if (!authToken.get()) {
      setUser(null);
      setBusinesses([]);
      setLoading(false);
      return null;
    }

    try {
      const data = await api.get('/api/auth/me');
      setUser(data.user);
      setBusinesses(data.businesses || []);
      return data.user;
    } catch {
      authToken.clear();
      setUser(null);
      setBusinesses([]);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(
    async (email, password) => {
      const data = await api.post('/api/auth/login', { email, password });
      const account = applySession(data);
      router.push(account.role === 'super_admin' ? '/admin' : '/dashboard');
      return account;
    },
    [applySession, router]
  );

  const register = useCallback(
    async ({ name, email, password }) => {
      const data = await api.post('/api/auth/register', { name, email, password });
      applySession(data);
      router.push('/dashboard');
      return data.user;
    },
    [applySession, router]
  );

  const logout = useCallback(() => {
    authToken.clear();
    setUser(null);
    setBusinesses([]);
    router.push('/login');
  }, [router]);

  const value = {
    user,
    businesses,
    loading,
    isAuthenticated: Boolean(user),
    isSuperAdmin: user?.role === 'super_admin',
    login,
    register,
    logout,
    refresh,
    setBusinesses,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside an AuthProvider');
  return context;
}

export default AuthProvider;
