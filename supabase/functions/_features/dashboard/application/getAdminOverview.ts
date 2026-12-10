import type { AuthenticatedPrincipal } from '../../auth/domain/types.ts';
import {
  buildEffectivePermissionsForRole,
  buildOverviewMetrics,
  type AdminOverviewReadModel,
} from '../domain/overview.ts';
import type { DashboardReadRepository } from '../domain/repository.ts';

export async function getAdminOverviewUseCase(
  principal: AuthenticatedPrincipal,
  repository: DashboardReadRepository,
): Promise<AdminOverviewReadModel> {
  const snapshot = await repository.fetchSnapshot(20);
  const roleCode = principal.profileRole ?? principal.appRole ?? 'superadmin';

  return {
    superadmin: {
      id: principal.id,
      username: principal.username,
      email: principal.email,
      role: principal.profileRole,
      status: principal.status,
    },
    metrics: buildOverviewMetrics(snapshot),
    profiles: snapshot.profiles,
    roles: snapshot.roles,
    modules: snapshot.modules,
    rolePermissions: snapshot.rolePermissions,
    effectivePermissions: buildEffectivePermissionsForRole(
      snapshot.modules,
      snapshot.rolePermissions,
      roleCode,
    ),
    auditLogs: snapshot.auditLogs,
    checkedAt: new Date().toISOString(),
  };
}
