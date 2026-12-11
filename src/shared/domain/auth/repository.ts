import type { AuthSession, SignInCredentials, UserAccountAccess } from './entities';

export interface AuthRepository {
  isConfigured(): boolean;
  signInWithUsername(credentials: SignInCredentials): Promise<AuthSession>;
  signOut(): Promise<void>;
  getAccountAccess(userId: string): Promise<UserAccountAccess>;
  getCurrentSession(): Promise<AuthSession | null>;
  onSessionChange(listener: (session: AuthSession | null) => void): () => void;
}
