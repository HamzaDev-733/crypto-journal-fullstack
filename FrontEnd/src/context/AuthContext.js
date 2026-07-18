import React, { createContext, useState, useEffect, useCallback } from 'react';
import {
  loginUser,
  registerUser,
  fetchCurrentUser,
  logoutUser,
} from '../services/AuthServices';

export const AuthContext = createContext(null);

const TOKEN_KEY = 'cj_token';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  // `loading` covers the initial "do we have a valid session?" check
  // on page load, so protected routes can wait instead of flashing
  // a redirect before we've confirmed the token is invalid.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // On mount (and whenever the token changes), verify it against the
  // backend and hydrate the user. If there's no token, or it's stale,
  // this resolves to a clean logged-out state.
  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const currentUser = await fetchCurrentUser();
        if (!cancelled) setUser(currentUser);
      } catch {
        if (!cancelled) {
          localStorage.removeItem(TOKEN_KEY);
          setToken(null);
          setUser(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    restoreSession();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // If the API client sees a 401 anywhere in the app, drop to a
  // logged-out state immediately rather than waiting for a re-render.
  useEffect(() => {
    const handleUnauthorized = () => {
      setToken(null);
      setUser(null);
    };
    window.addEventListener('cj:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('cj:unauthorized', handleUnauthorized);
  }, []);

  const login = useCallback(async (credentials) => {
    setError(null);
    try {
      const { token: newToken, user: newUser } = await loginUser(credentials);
      localStorage.setItem(TOKEN_KEY, newToken);
      setToken(newToken);
      setUser(newUser);
      return newUser;
    } catch (err) {
      const message = err.response?.data?.message || 'Could not log in. Check your credentials and try again.';
      setError(message);
      throw new Error(message);
    }
  }, []);

  const register = useCallback(async (payload) => {
    setError(null);
    try {
      const { token: newToken, user: newUser } = await registerUser(payload);
      localStorage.setItem(TOKEN_KEY, newToken);
      setToken(newToken);
      setUser(newUser);
      return newUser;
    } catch (err) {
      const message = err.response?.data?.message || 'Could not create your account. Please try again.';
      setError(message);
      throw new Error(message);
    }
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const value = {
    user,
    token,
    loading,
    error,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
