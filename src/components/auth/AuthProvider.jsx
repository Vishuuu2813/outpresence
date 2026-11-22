'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, authToken } from '@/lib/client/api';

const AuthContext = createContext(null);
const SESSION_KEY = 'outpresence.session';
const ACTIVE_BIZ_KEY = 'outpresence.activeBusinessId';

function readSnapshot() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function readActiveBizId() {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(ACTIVE_BIZ_KEY) || '';
  } catch {
    return '';
  }
}

function writeSnapshot(user, businesses) {
  if (typeof window === 'undefined') return;
  if (!user) {
    window.localStorage.removeItem(SESSION_KEY);
    window.localStorage.removeItem(ACTIVE_BIZ_KEY);
    return;
  }
  window.localStorage.setItem(SESSION_KEY, JSON.stringify({ user, businesses: businesses || [] }));
}

export function AuthProvider({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [businesses, setBusinesses] = useState([]);
  const [activeBusinessId, setActiveBusinessId] = useState('');
  const [loading, setLoading] = useState(true);

  const setActiveBusiness = useCallback((bizOrId) => {
    const id = typeof bizOrId === 'string' ? bizOrId : bizOrId?._id || '';
    setActiveBusinessId(id);
    if (typeof window !== 'undefined') {
      if (id) window.localStorage.setItem(ACTIVE_BIZ_KEY, String(id));
      else window.localStorage.removeItem(ACTIVE_BIZ_KEY);
    }
  }, []);

  const activeBusiness = useMemo(() => {
    if (!businesses?.length) return null;
    return (
      businesses.find((b) => String(b._id) === String(activeBusinessId)) ||
      businesses[0] ||
      null
    );
  }, [businesses, activeBusinessId]);

  const applySession = useCallback((data) => {
    authToken.set(data.token);
    setUser(data.user);
    setBusinesses(data.businesses || []);
    writeSnapshot(data.user, data.businesses);
    return data.user;
  }, []);

  const refresh = useCallback(async () => {
    if (!authToken.get()) {
      setUser(null);
      setBusinesses([]);
      writeSnapshot(null);
      setLoading(false);
      return null;
    }

    try {
      const data = await api.get('/api/auth/me', { fresh: true });
      setUser(data.user);
      setBusinesses(data.businesses || []);
      writeSnapshot(data.user, data.businesses);
      return data.user;
    } catch (error) {
      // Clear cached session if rejected by server (invalid token, banned, or expired).
      if (error?.status === 401 || error?.status === 403) {
        authToken.clear();
        writeSnapshot(null);
        setUser(null);
        setBusinesses([]);
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setActiveBusinessId(readActiveBizId());
    // Paint the shell from the last known session, then revalidate in the background.
    const snapshot = readSnapshot();
    if (authToken.get() && snapshot?.user) {
      setUser(snapshot.user);
      setBusinesses(snapshot.businesses || []);
      setLoading(false);
    }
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

  const logout = useCallback(() => {
    authToken.clear();
    writeSnapshot(null);
    api.invalidate();
    setUser(null);
    setBusinesses([]);
    setActiveBusinessId('');
    router.push('/login');
  }, [router]);

  const value = {
    user,
    businesses,
    activeBusiness,
    setActiveBusiness,
    loading,
    isAuthenticated: Boolean(user),
    isSuperAdmin: user?.role === 'super_admin',
    login,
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
