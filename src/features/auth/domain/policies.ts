import type { AuthUser, UserAccountAccess, UserRole, UserStatus } from './entities';

export function isActiveStatus(status: UserStatus | null): boolean {
  return status === 'active';
}

export function isSuperadminRole(appRole: string | null, profileRole: UserRole | null): boolean {
  return appRole === 'superadmin' || profileRole === 'superadmin';
}

export function assertSuperadminAccess(user: AuthUser, access: UserAccountAccess): void {
  if (!isActiveStatus(access.status)) {
    throw new Error('Account is inactive. Access has been disabled.');
  }

  if (!isSuperadminRole(user.appRole, access.role)) {
    throw new Error('Access denied: superadmin privileges are required.');
  }
}
