import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import * as authApi from '../api/authApi';
import { ApiError, type AuthUser } from '../api/types';
import {
  clearSession,
  getStoredToken,
  getStoredUserJson,
  persistSession,
} from '../storage/authStorage';
import { syncOnboardingProfile } from '../onboarding/syncOnboardingProfile';

type AuthState = {
  token: string | null;
  user: AuthUser | null;
  ready: boolean;
};

type AuthContextValue = AuthState & {
  signIn: (token: string, user: AuthUser) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: (user: AuthUser) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    token: null,
    user: null,
    ready: false,
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [token, userJson] = await Promise.all([
          getStoredToken(),
          getStoredUserJson(),
        ]);
        if (cancelled) {
          return;
        }
        if (token && userJson) {
          setState({
            token,
            user: JSON.parse(userJson) as AuthUser,
            ready: true,
          });
          try {
            await syncOnboardingProfile(token);
          } catch (e) {
            if (__DEV__) {
              console.warn('Onboarding profile sync failed', e);
            }
          }
        } else {
          setState({ token: null, user: null, ready: true });
        }
      } catch {
        if (!cancelled) {
          setState({ token: null, user: null, ready: true });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (token: string, user: AuthUser) => {
    await persistSession(token, JSON.stringify(user));
    setState({ token, user, ready: true });
    try {
      await syncOnboardingProfile(token);
    } catch (e) {
      if (__DEV__) {
        console.warn('Onboarding profile sync failed', e);
      }
    }
  }, []);

  const refreshUser = useCallback(async (user: AuthUser) => {
    const token = (await getStoredToken()) ?? state.token;
    if (!token) {
      return;
    }
    await persistSession(token, JSON.stringify(user));
    setState(s => ({ ...s, user }));
  }, [state.token]);

  const signOut = useCallback(async () => {
    const t = state.token ?? (await getStoredToken());
    if (t) {
      try {
        await authApi.logout(t);
      } catch (e) {
        if (!(e instanceof ApiError) && __DEV__) {
          console.warn('Logout API failed', e);
        }
      }
    }
    await clearSession();
    setState({ token: null, user: null, ready: true });
  }, [state.token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      signIn,
      signOut,
      refreshUser,
    }),
    [state, signIn, signOut, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
