import type { UserRole, UserStatus } from '../../auth/domain/entities';
import type {
  EvaluatedPermissionNode,
  ModuleNode,
  RoleDefinition,
  RolePermission,
} from '../../permissions/domain/entities';
import type { Profile } from '../../profiles/domain/entities';

export type AuditAction =
  | 'created'
  | 'edited'
  | 'deleted'
  | 'activated'
  | 'deactivated'
  | (string & {});

export interface AuditLog {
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

export interface AdminOverview {
  superadmin: {
    id: string;
    username: string | null;
    email?: string | null;
    role?: UserRole | null;
    status?: UserStatus | null;
  };
  metrics: OverviewMetrics;
  profiles: Profile[];
  roles: RoleDefinition[];
  modules: ModuleNode[];
  rolePermissions: RolePermission[];
  effectivePermissions: EvaluatedPermissionNode[];
  auditLogs: AuditLog[];
  checkedAt: string;
}
