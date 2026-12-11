import type {
  EvaluatedPermissionNode,
  ModuleNode,
  PermissionAction,
  PermissionFlags,
  RolePermission,
} from './entities';

export const EMPTY_PERMISSION_FLAGS: PermissionFlags = {
  can_view: false,
  can_add: false,
  can_edit: false,
  can_delete: false,
  can_access: false,
};

export const ACTION_TO_FLAG_KEY: Record<PermissionAction, keyof PermissionFlags> = {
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
    return { ...EMPTY_PERMISSION_FLAGS };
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
  modules: readonly ModuleNode[],
  rolePermissions: readonly RolePermission[],
  roleCode: string,
): EvaluatedPermissionNode[] {
  const permByModuleId = new Map<string, RolePermission>();
  for (const rp of rolePermissions) {
    if (rp.role_code === roleCode) {
      permByModuleId.set(rp.module_id, rp);
    }
  }

  const parents = modules
    .filter((m) => m.level === 'module' && m.parent_id === null)
    .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));

  const childrenByParent = new Map<string, ModuleNode[]>();
  for (const mod of modules) {
    if (mod.level === 'sub_module' && mod.parent_id) {
      const list = childrenByParent.get(mod.parent_id) ?? [];
      list.push(mod);
      childrenByParent.set(mod.parent_id, list);
    }
  }

  return parents.map((parent) => {
    const parentRaw = permByModuleId.get(parent.id) ?? EMPTY_PERMISSION_FLAGS;
    const parentEffective = sanitizePermissionFlags(parentRaw, parent.available_actions);

    const rawChildren = (childrenByParent.get(parent.id) ?? []).sort(
      (a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name),
    );

    const evaluatedChildren: EvaluatedPermissionNode[] = rawChildren.map((child) => {
      const childRaw = permByModuleId.get(child.id) ?? EMPTY_PERMISSION_FLAGS;
      const sanitizedChild = sanitizePermissionFlags(childRaw, child.available_actions);
      const childEffective = parentEffective.can_view ? sanitizedChild : { ...EMPTY_PERMISSION_FLAGS };

      return {
        module: child,
        raw: sanitizedChild,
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
  const key = ACTION_TO_FLAG_KEY[action];
  for (const parent of tree) {
    if (parent.module.code === moduleCode) {
      return parent.effective[key];
    }
    for (const child of parent.children) {
      if (child.module.code === moduleCode) {
        return child.effective[key];
      }
    }
  }
  return false;
}
