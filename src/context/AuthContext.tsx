import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';

interface AuthContextValue {
  user: User | null;
  authLoading: boolean;
  authError: string | null;
  googleMapsApiKey: string;
  googleAccessToken: string | null;
  signInWithGoogle: () => Promise<string | null>;
  connectGoogleWorkspace: () => Promise<string | null>;
  clearGoogleAccessToken: () => void;
  signOutUser: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
  apiFetch: <T = unknown>(path: string, init?: RequestInit) => Promise<T>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  // In-memory only OAuth access token (never persisted to localStorage/sessionStorage)
  const [googleAccessToken, setGoogleAccessToken] = useState<string | null>(null);
  const [googleMapsApiKey, setGoogleMapsApiKey] = useState<string>(
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setGoogleAccessToken(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.googleMapsApiKey && !googleMapsApiKey) {
          setGoogleMapsApiKey(data.googleMapsApiKey);
        }
      })
      .catch(() => {
        // Ignore config lookup errors during initial offline render
      });
    return () => {
      active = false;
    };
  }, [googleMapsApiKey]);

  const signInWithGoogle = useCallback(async (): Promise<string | null> => {
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleAuthProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential?.accessToken ?? null;
      setGoogleAccessToken(token);
      return token;
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message.replace('Firebase: ', '')
          : 'Google sign-in could not be completed.';
      setAuthError(msg);
      throw error;
    }
  }, []);

  const connectGoogleWorkspace = useCallback(async (): Promise<string | null> => {
    return signInWithGoogle();
  }, [signInWithGoogle]);

  const clearGoogleAccessToken = useCallback(() => {
    setGoogleAccessToken(null);
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    setGoogleAccessToken(null);
    await signOut(auth);
  }, []);

  const getIdToken = useCallback(async () => {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  }, []);

  const apiFetch = useCallback(
    async <T = unknown>(path: string, init: RequestInit = {}): Promise<T> => {
      const headers = new Headers(init.headers);
      if (!headers.has('Content-Type') && init.body) {
        headers.set('Content-Type', 'application/json');
      }
      if (auth.currentUser) {
        try {
          const token = await auth.currentUser.getIdToken();
          headers.set('Authorization', `Bearer ${token}`);
        } catch {
          // Proceed without token if refresh fails
        }
      }

      const response = await fetch(path, { ...init, headers });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error || `Request failed (${response.status})`);
      }
      return data as T;
    },
    []
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        authError,
        googleMapsApiKey,
        googleAccessToken,
        signInWithGoogle,
        connectGoogleWorkspace,
        clearGoogleAccessToken,
        signOutUser,
        getIdToken,
        apiFetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
