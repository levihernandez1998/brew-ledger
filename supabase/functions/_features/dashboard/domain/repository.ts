import type { ModuleRecord, RolePermissionRecord, RoleRecord } from '../../permissions/domain/types.ts';
import type { AuditLogItem, ProfileSummary } from './overview.ts';

export interface DashboardSnapshot {
  profiles: ProfileSummary[];
  roles: RoleRecord[];
  modules: ModuleRecord[];
  rolePermissions: RolePermissionRecord[];
  auditLogs: AuditLogItem[];
}

export interface DashboardReadRepository {
  fetchSnapshot(auditLimit?: number): Promise<DashboardSnapshot>;
}
