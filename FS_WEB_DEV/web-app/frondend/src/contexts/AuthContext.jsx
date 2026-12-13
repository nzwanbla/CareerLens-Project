import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi, registerUnauthorizedHandler } from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await authApi.me();
      setUser(res?.authenticated ? res?.data?.user || null : null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      setUser(null);
    });
    refresh();
    return () => registerUnauthorizedHandler(null);
  }, [refresh]);

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    const loggedInUser = res?.data?.user || null;
    setUser(loggedInUser);
    return res;
  };

  const register = async (payload) => {
    const res = await authApi.register(payload);
    const newUser = res?.data?.user || null;
    setUser(newUser);
    return res;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
    }
  };

  const updateUserState = (updatedUser) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loading,
        login,
        register,
        logout,
        refresh,
        updateUserState
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  }
  return ctx;
}
