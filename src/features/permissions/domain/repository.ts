import type {
  CreateModuleInput,
  CreateRoleInput,
  ModuleNode,
  PermissionFlags,
  RoleDefinition,
  RolePermission,
} from './entities';

export interface PermissionsRepository {
  createRole(input: CreateRoleInput): Promise<RoleDefinition>;
  createModule(input: CreateModuleInput): Promise<ModuleNode>;
  deleteModule(id: string): Promise<void>;
  upsertRolePermission(input: {
    roleCode: string;
    moduleId: string;
    flags: PermissionFlags;
  }): Promise<RolePermission>;
}
