import { useEffect, useState } from 'react';
import { verifySuperadminSession } from '../application/verifySession';
import type { AuthSession } from '../domain/entities';
import type { AuthRepository } from '../domain/repository';

export interface AuthSessionState {
  session: AuthSession | null;
  checking: boolean;
  error: string | null;
}

export function useAuthSession(authRepository: AuthRepository): AuthSessionState {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authRepository.isConfigured()) {
      setChecking(false);
      return;
    }

    let active = true;

    async function handleSession(candidate: AuthSession | null) {
      try {
        const verified = await verifySuperadminSession(candidate, authRepository);
        if (!active) return;
        setSession(verified);
        setError(null);
      } catch (err) {
        if (!active) return;
        setSession(null);
        setError(err instanceof Error ? err.message : 'Role check failed.');
      } finally {
        if (active) {
          setChecking(false);
        }
      }
    }

    void authRepository.getCurrentSession().then((initialSession) => {
      void handleSession(initialSession);
    });

    const unsubscribe = authRepository.onSessionChange((nextSession) => {
      void handleSession(nextSession);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [authRepository]);

  return { session, checking, error };
}
