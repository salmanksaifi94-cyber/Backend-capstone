import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, renewSession, setAccessToken } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    renewSession()
      .then((session) => setUser(session.user))
      .catch(() => setAccessToken(null))
      .finally(() => setLoading(false));
  }, []);

  const signIn = useCallback(async (credentials) => {
    const result = await api('/auth/login', { method: 'POST', body: JSON.stringify(credentials) });
    setAccessToken(result.accessToken);
    setUser(result.user);
    return result.user;
  }, []);
  const signUp = useCallback(async (details) => {
    const result = await api('/auth/register', { method: 'POST', body: JSON.stringify(details) });
    setAccessToken(result.accessToken);
    setUser(result.user);
    return result.user;
  }, []);
  const signOut = useCallback(async () => {
    try { await api('/auth/logout', { method: 'POST' }); } finally {
      setAccessToken(null);
      setUser(null);
    }
  }, []);
  const value = useMemo(() => ({ user, loading, signIn, signUp, signOut, setUser }), [user, loading, signIn, signUp, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
