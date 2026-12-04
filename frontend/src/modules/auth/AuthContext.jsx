import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../../services/authService';
import { getStoredToken, setStoredToken } from '../../services/apiClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const hydrateUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const data = await authService.me();
      setUser(data.user);
    } catch {
      setStoredToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrateUser();
  }, [hydrateUser]);

  const establishSession = (data) => {
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const login = async (email, password) => {
    const data = await authService.login(email, password);
    return establishSession(data);
  };

  const signupFresher = async (payload) => {
    const data = await authService.signupFresher(payload);
    return establishSession(data);
  };

  const signupHR = async (payload) => {
    const data = await authService.signupHR(payload);
    return establishSession(data);
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Ignore network errors when clearing local session
    } finally {
      setStoredToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        signupFresher,
        signupHR,
        logout,
        refreshUser: hydrateUser,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
