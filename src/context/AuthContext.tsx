
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import type { Session, User } from '@supabase/supabase-js';

import { supabase } from '../services/supabase';
import * as authApi from '../services/authApi';

type AuthContextType = {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signIn: (studentId: string, password: string) => Promise<void>;
  signUp: (
    studentId: string,
    password: string,
    fullName: string
  ) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    let timeoutId: ReturnType<typeof setTimeout>;

    async function loadSession() {
      try {
        const timeout = new Promise<never>((_, reject) => {
          timeoutId = setTimeout(() => {
            reject(new Error('Session loading timed out.'));
          }, 10000);
        });

        const result = await Promise.race([
          supabase.auth.getSession(),
          timeout,
        ]);

        if (!mounted) return;

        if (result.error) {
          console.error('Session loading error:', result.error.message);
          setSession(null);
        } else {
          setSession(result.data.session);
        }
      } catch (error) {
        console.error('Session initialization failed:', error);

        if (mounted) {
          setSession(null);
        }
      } finally {
        clearTimeout(timeoutId);

        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (mounted) {
        setSession(newSession);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      clearTimeout(timeoutId);
      subscription.unsubscribe();
    };
  }, []);

  async function signIn(studentId: string, password: string) {
    await authApi.signIn(studentId, password);
  }

  async function signUp(
    studentId: string,
    password: string,
    fullName: string
  ) {
    await authApi.signUp(studentId, password, fullName);
  }

  async function signOut() {
    await authApi.signOut();
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        loading,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
