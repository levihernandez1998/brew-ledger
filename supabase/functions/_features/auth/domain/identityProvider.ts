import type { AuthenticatedPrincipal, LoginSessionPayload } from './types.ts';

export interface UsernameAuthResult {
  principal: AuthenticatedPrincipal;
  session: LoginSessionPayload;
}

export interface IdentityProvider {
  resolvePrincipal(authHeader: string | null): Promise<AuthenticatedPrincipal>;
  authenticateWithUsername(username: string, password: string): Promise<UsernameAuthResult>;
}
