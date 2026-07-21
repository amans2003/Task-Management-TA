'use client';

/**
 * Authentication context.
 *
 * Holds the current user + token in React state (hydrated from localStorage on
 * mount) and exposes `login`, `signup`, and `logout`. Wrap the app in
 * `<AuthProvider>` and consume via the `useAuth()` hook.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { authApi } from '@/lib/api/endpoints';
import {
  clearToken,
  getStoredUser,
  getToken,
  setStoredUser,
  setToken,
} from '@/lib/auth/token';
import type { User } from '@/lib/types';

interface AuthContextValue {
  user: User | null;
  /** True until the initial localStorage hydration completes. */
  loading: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<User>;
  signup: (name: string, email: string, password: string) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Hydrate from storage on mount; re-validate the token against /auth/me so a
  // stale user object never lingers after a role change or expiry.
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    setUser(getStoredUser());
    authApi
      .me()
      .then(({ user: fresh }) => {
        setUser(fresh);
        setStoredUser(fresh);
      })
      .catch(() => {
        clearToken();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const persist = useCallback((nextUser: User, token: string) => {
    setToken(token);
    setStoredUser(nextUser);
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const { user: u, token } = await authApi.login(email, password);
      persist(u, token);
      return u;
    },
    [persist]
  );

  const signup = useCallback(
    async (name: string, email: string, password: string) => {
      const { user: u, token } = await authApi.signup(name, email, password);
      persist(u, token);
      return u;
    },
    [persist]
  );

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isAdmin: user?.role === 'admin',
      login,
      signup,
      logout,
    }),
    [user, loading, login, signup, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Access the auth context. Throws if used outside the provider. */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an <AuthProvider>');
  return ctx;
}
