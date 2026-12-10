import { assertSuperadminPrincipal } from '../domain/superadminPolicy.ts';
import type { IdentityProvider } from '../domain/identityProvider.ts';
import type { AuthenticatedPrincipal } from '../domain/types.ts';

export async function authorizeSuperadmin(
  authHeader: string | null,
  identityProvider: IdentityProvider,
): Promise<AuthenticatedPrincipal> {
  const principal = await identityProvider.resolvePrincipal(authHeader);
  assertSuperadminPrincipal(principal);
  return principal;
}
