import type { AuditAction } from '../../../_shared/domain/audit.ts';
import type { UserRole, UserStatus } from '../../auth/domain/types.ts';
import {
  evaluatePermissionTree,
  type EvaluatedPermissionNode,
} from '../../permissions/domain/permissionEvaluator.ts';
import type { ModuleRecord, RolePermissionRecord, RoleRecord } from '../../permissions/domain/types.ts';
import type { ProfileRecord } from '../../profiles/domain/profile.ts';

export type ProfileSummary = ProfileRecord;

export interface AuditLogItem {
  id: string;
  actor_id: string | null;
  action: AuditAction;
  target_table: string | null;
  target_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface OverviewMetrics {
  totalUsers: number;
  activeUsersCount: number;
  rolesCount: number;
  modulesCount: number;
  auditEventsCount: number;
}

export interface AdminOverviewReadModel {
  superadmin: {
    id: string;
    username: string | null;
    email: string | null;
    role: UserRole | null;
    status: UserStatus | null;
  };
  metrics: OverviewMetrics;
  profiles: ProfileSummary[];
  roles: RoleRecord[];
  modules: ModuleRecord[];
  rolePermissions: RolePermissionRecord[];
  effectivePermissions: EvaluatedPermissionNode[];
  auditLogs: AuditLogItem[];
  checkedAt: string;
}

export function buildOverviewMetrics(params: {
  profiles: readonly ProfileSummary[];
  roles: readonly RoleRecord[];
  modules: readonly ModuleRecord[];
  auditLogs: readonly AuditLogItem[];
}): OverviewMetrics {
  return {
    totalUsers: params.profiles.length,
    activeUsersCount: params.profiles.filter((profile) => profile.status === 'active').length,
    rolesCount: params.roles.length,
    modulesCount: params.modules.length,
    auditEventsCount: params.auditLogs.length,
  };
}

export function buildEffectivePermissionsForRole(
  modules: readonly ModuleRecord[],
  rolePermissions: readonly RolePermissionRecord[],
  roleCode: string,
): EvaluatedPermissionNode[] {
  return evaluatePermissionTree(modules, rolePermissions, roleCode);
}
