/**
 * Token storage helpers.
 *
 * The JWT and cached user live in localStorage. All access is guarded for SSR
 * (where `window` is undefined) so these can be imported anywhere safely.
 */
import type { User } from '@/lib/types';

const TOKEN_KEY = 'mtm.token';
const USER_KEY = 'mtm.user';

const isBrowser = () => typeof window !== 'undefined';

/** Read the stored JWT, or null when absent / server-side. */
export const getToken = (): string | null =>
  isBrowser() ? window.localStorage.getItem(TOKEN_KEY) : null;

/** Persist the JWT. */
export const setToken = (token: string): void => {
  if (isBrowser()) window.localStorage.setItem(TOKEN_KEY, token);
};

/** Read and parse the cached user, or null. */
export const getStoredUser = (): User | null => {
  if (!isBrowser()) return null;
  const raw = window.localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
};

/** Cache the user object for instant hydration on reload. */
export const setStoredUser = (user: User): void => {
  if (isBrowser()) window.localStorage.setItem(USER_KEY, JSON.stringify(user));
};

/** Remove all auth state (logout / 401). */
export const clearToken = (): void => {
  if (!isBrowser()) return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
};
