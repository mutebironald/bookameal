import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, onUnauthorized, tokenStore } from '../api/client';
import { useToast } from '../components/Toaster';

const AuthContext = createContext(null);

export const homeFor = user => (user && user.role === 'caterer' ? '/caterer' : '/menu');

export function AuthProvider({ children }) {
  const toast = useToast();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(tokenStore.get()));

  // Restore the session from a stored token.
  useEffect(() => {
    if (!tokenStore.get()) return;
    api.me()
      .then(data => setUser(data.user))
      .catch(() => tokenStore.clear())
      .finally(() => setLoading(false));
  }, []);

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    onUnauthorized(err => {
      logout();
      toast.error((err && err.message) || 'Your session has ended. Please sign in again.');
    });
  }, [logout, toast]);

  const startSession = useCallback(data => {
    tokenStore.set(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const login = useCallback((email, password) => api.login(email, password).then(startSession), [startSession]);
  const signup = useCallback(body => api.signup(body).then(startSession), [startSession]);

  const value = useMemo(() => ({ user, loading, login, signup, logout }), [user, loading, login, signup, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
