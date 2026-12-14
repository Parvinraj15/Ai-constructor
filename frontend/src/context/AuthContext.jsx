import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { loginUser, logoutUser, registerUser } from '../services/authService';

const SESSION_KEY = 'sb_auth_session';

function readStoredSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.user || !parsed.authMode) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeStoredSession(session) {
  try {
    if (!session) {
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      // Never store plain-text passwords in browser storage
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage quota errors
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => readStoredSession());

  const persistSession = useCallback((nextSession) => {
    setSession(nextSession);
    writeStoredSession(nextSession);
  }, []);

  const login = useCallback(
    async ({ email, password }) => {
      const data = await loginUser({ email, password });
      const nextSession = {
        token: data.access_token || data.token,
        authMode: 'jwt',
        user: data.user || { full_name: email.split('@')[0], email, phone: '' },
      };
      persistSession(nextSession);
      return nextSession;
    },
    [persistSession]
  );

  const register = useCallback(
    async ({ full_name, email, phone, password }) => {
      const data = await registerUser({ full_name, email, phone, password });
      if (data.access_token || data.token) {
        const nextSession = {
          token: data.access_token || data.token,
          authMode: 'jwt',
          user: data.user || { full_name, email, phone },
        };
        persistSession(nextSession);
      }
      return data;
    },
    [persistSession]
  );

  const enterLayoutPreview = useCallback(
    (profile = {}) => {
      const nextSession = {
        token: null,
        authMode: 'preview',
        user: {
          full_name: profile.full_name?.trim() || 'Preview Engineer',
          email: profile.email?.trim() || 'preview@builders.local',
          phone: profile.phone?.trim() || '',
        },
      };
      persistSession(nextSession);
      return nextSession;
    },
    [persistSession]
  );

  const logout = useCallback(async () => {
    if (session?.authMode === 'jwt' && session?.token) {
      try {
        await logoutUser();
      } catch {
        // Proceed clearing client session even if server already expired token
      }
    }
    persistSession(null);
  }, [session, persistSession]);

  const updateProfileState = useCallback(
    (updates) => {
      if (!session) return;
      const nextSession = {
        ...session,
        user: { ...session.user, ...updates },
      };
      persistSession(nextSession);
    },
    [session, persistSession]
  );

  const value = useMemo(
    () => ({
      user: session?.user || null,
      token: session?.token || null,
      authMode: session?.authMode || null,
      isAuthenticated: Boolean(session?.user),
      login,
      register,
      enterLayoutPreview,
      logout,
      updateProfileState,
    }),
    [session, login, register, enterLayoutPreview, logout, updateProfileState]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
