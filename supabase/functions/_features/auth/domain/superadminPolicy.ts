import { ForbiddenError } from '../../../_shared/domain/errors.ts';
import type { AuthenticatedPrincipal } from './types.ts';

export function isActivePrincipal(principal: AuthenticatedPrincipal): boolean {
  return principal.status === 'active';
}

export function isSuperadminPrincipal(principal: AuthenticatedPrincipal): boolean {
  return principal.appRole === 'superadmin' || principal.profileRole === 'superadmin';
}

export function assertSuperadminPrincipal(principal: AuthenticatedPrincipal): void {
  if (!isActivePrincipal(principal)) {
    throw new ForbiddenError('Account is inactive. Access has been disabled.');
  }

  if (!isSuperadminPrincipal(principal)) {
    throw new ForbiddenError('Forbidden: superadmin role required.');
  }
}
