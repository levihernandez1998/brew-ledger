import { ValidationError } from '../../../_shared/domain/errors.ts';
import {
  ALL_PERMISSION_ACTIONS,
  type EvaluatedPermissionNode,
  type ModuleRecord,
  type PermissionAction,
  type PermissionFlags,
  type PermissionLevel,
  type RolePermissionRecord,
} from './types.ts';

const EMPTY_FLAGS: PermissionFlags = {
  can_view: false,
  can_add: false,
  can_edit: false,
  can_delete: false,
  can_access: false,
};

const ACTION_FLAG_KEY: Record<PermissionAction, keyof PermissionFlags> = {
  view: 'can_view',
  add: 'can_add',
  edit: 'can_edit',
  delete: 'can_delete',
  access: 'can_access',
};

export function sanitizePermissionFlags(
  flags: Partial<PermissionFlags>,
  availableActions: readonly PermissionAction[],
): PermissionFlags {
  const available = new Set(availableActions);
  const canView = available.has('view') && Boolean(flags.can_view);

  if (!canView) {
    return { ...EMPTY_FLAGS };
  }

  return {
    can_view: true,
    can_add: available.has('add') && Boolean(flags.can_add),
    can_edit: available.has('edit') && Boolean(flags.can_edit),
    can_delete: available.has('delete') && Boolean(flags.can_delete),
    can_access: available.has('access') && Boolean(flags.can_access),
  };
}

export function evaluatePermissionTree(
  modules: readonly ModuleRecord[],
  rolePermissions: readonly RolePermissionRecord[],
  roleCode: string,
): EvaluatedPermissionNode[] {
  const permByModuleId = new Map<string, RolePermissionRecord>();
  for (const rp of rolePermissions) {
    if (rp.role_code === roleCode) {
      permByModuleId.set(rp.module_id, rp);
    }
  }

  const parents = modules
    .filter((m) => m.level === 'module' && m.parent_id === null)
    .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));

  const childrenByParent = new Map<string, ModuleRecord[]>();
  for (const mod of modules) {
    if (mod.level === 'sub_module' && mod.parent_id) {
      const list = childrenByParent.get(mod.parent_id) ?? [];
      list.push(mod);
      childrenByParent.set(mod.parent_id, list);
    }
  }

  return parents.map((parent) => {
    const parentRaw = permByModuleId.get(parent.id) ?? EMPTY_FLAGS;
    const parentEffective = sanitizePermissionFlags(parentRaw, parent.available_actions);

    const rawChildren = (childrenByParent.get(parent.id) ?? []).sort(
      (a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name),
    );

    const evaluatedChildren: EvaluatedPermissionNode[] = rawChildren.map((child) => {
      const childRaw = permByModuleId.get(child.id) ?? EMPTY_FLAGS;
      const childEffective = parentEffective.can_view
        ? sanitizePermissionFlags(childRaw, child.available_actions)
        : { ...EMPTY_FLAGS };

      return {
        module: child,
        raw: sanitizePermissionFlags(childRaw, child.available_actions),
        effective: childEffective,
        children: [],
      };
    });

    return {
      module: parent,
      raw: parentEffective,
      effective: parentEffective,
      children: evaluatedChildren,
    };
  });
}

export function hasEvaluatedPermission(
  tree: readonly EvaluatedPermissionNode[],
  moduleCode: string,
  action: PermissionAction,
): boolean {
  const flagKey = ACTION_FLAG_KEY[action];
  for (const parent of tree) {
    if (parent.module.code === moduleCode) {
      return parent.effective[flagKey];
    }
    for (const child of parent.children) {
      if (child.module.code === moduleCode) {
        return child.effective[flagKey];
      }
    }
  }
  return false;
}

export interface CreateModuleInput {
  parent_id?: string | null;
  code?: string;
  name?: string;
  level?: string;
  available_actions?: string[];
  sort_order?: number;
}

export interface ValidatedCreateModule {
  parent_id: string | null;
  code: string;
  name: string;
  level: PermissionLevel;
  available_actions: PermissionAction[];
  sort_order: number;
}

export function validateCreateModule(input: CreateModuleInput): ValidatedCreateModule {
  const name = input.name?.trim() ?? '';
  if (!name) {
    throw new ValidationError('Module name is required.');
  }

  const code = (input.code?.trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, '_')).replace(/^_+|_+$/g, '');
  if (!code) {
    throw new ValidationError('Module code is required.');
  }

  const level = input.level as PermissionLevel;
  if (level !== 'module' && level !== 'sub_module') {
    throw new ValidationError('Level must be either module or sub_module.');
  }

  const parentId = input.parent_id?.trim() || null;
  if (level === 'module' && parentId !== null) {
    throw new ValidationError('A parent module cannot have a parent_id.');
  }
  if (level === 'sub_module' && !parentId) {
    throw new ValidationError('A sub_module must belong to a parent module.');
  }

  const requestedActions = (input.available_actions ?? ['view']).filter((action): action is PermissionAction =>
    ALL_PERMISSION_ACTIONS.includes(action as PermissionAction),
  );

  const uniqueActions = Array.from(new Set<PermissionAction>(['view', ...requestedActions]));
  const sortOrder = Number.isFinite(Number(input.sort_order)) ? Number(input.sort_order) : 0;

  return {
    parent_id: parentId,
    code,
    name,
    level,
    available_actions: uniqueActions,
    sort_order: sortOrder,
  };
}

export interface CreateRoleInput {
  code?: string;
  name?: string;
  description?: string | null;
}

export function validateCreateRole(input: CreateRoleInput): {
  code: string;
  name: string;
  description: string | null;
} {
  const name = input.name?.trim() ?? '';
  if (!name) {
    throw new ValidationError('Role name is required.');
  }

  const code = (input.code?.trim() || name)
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '');

  if (!code) {
    throw new ValidationError('Role code is required.');
  }

  return {
    code,
    name,
    description: input.description?.trim() || null,
  };
}
