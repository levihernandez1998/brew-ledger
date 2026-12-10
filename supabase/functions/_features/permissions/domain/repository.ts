import type { AuditAction } from '../../../_shared/domain/audit.ts';
import type { ValidatedCreateModule } from './permissionEvaluator.ts';
import type {
  ModuleRecord,
  PermissionFlags,
  PermissionMatrix,
  RolePermissionRecord,
  RoleRecord,
} from './types.ts';

export interface PermissionsAuditPayload {
  actorId: string;
  action: AuditAction;
  targetTable: 'roles' | 'modules' | 'role_permissions';
  targetId: string | null;
  metadata?: Record<string, unknown>;
}

export interface PermissionsRepository {
  fetchMatrix(): Promise<PermissionMatrix>;
  findModuleById(id: string): Promise<ModuleRecord | null>;
  createRole(input: { code: string; name: string; description: string | null; actorId: string }): Promise<RoleRecord>;
  createModule(input: ValidatedCreateModule & { actorId: string }): Promise<ModuleRecord>;
  deleteModule(id: string): Promise<void>;
  upsertRolePermission(input: {
    roleCode: string;
    moduleId: string;
    flags: PermissionFlags;
    actorId: string;
  }): Promise<RolePermissionRecord>;
  recordAudit(payload: PermissionsAuditPayload): Promise<void>;
}
