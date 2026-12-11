export type PermissionLevel = 'module' | 'sub_module';

export type PermissionAction = 'view' | 'add' | 'edit' | 'delete' | 'access';

export const ALL_PERMISSION_ACTIONS: readonly PermissionAction[] = [
  'view',
  'add',
  'edit',
  'delete',
  'access',
];

export interface RoleDefinition {
  code: string;
  name: string;
  description: string | null;
  is_system: boolean;
  created_at: string;
  updated_at: string;
}

export interface ModuleNode {
  id: string;
  parent_id: string | null;
  code: string;
  name: string;
  level: PermissionLevel;
  available_actions: PermissionAction[];
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface PermissionFlags {
  can_view: boolean;
  can_add: boolean;
  can_edit: boolean;
  can_delete: boolean;
  can_access: boolean;
}

export interface RolePermission extends PermissionFlags {
  id: string;
  role_code: string;
  module_id: string;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface EvaluatedPermissionNode {
  module: ModuleNode;
  raw: PermissionFlags;
  effective: PermissionFlags;
  children: EvaluatedPermissionNode[];
}

export interface CreateModuleInput {
  parent_id: string | null;
  code: string;
  name: string;
  level: PermissionLevel;
  available_actions: PermissionAction[];
  sort_order?: number;
}

export interface CreateRoleInput {
  code: string;
  name: string;
  description?: string;
}
