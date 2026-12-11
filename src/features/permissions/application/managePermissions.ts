import { sanitizePermissionFlags } from "../../../shared/domain/permission/evaluator";
import type {
  ModuleNode,
  RolePermission,
  PermissionFlags,
  RoleDefinition,
  CreateModuleInput,
  CreateRoleInput,
} from "../../../shared/domain/permission/entities";
import type { PermissionsRepository } from "../../../shared/domain/permission/repository";

export async function createRoleUseCase(
  input: CreateRoleInput,
  repository: PermissionsRepository,
): Promise<RoleDefinition> {
  const name = input.name.trim();
  if (!name) {
    throw new Error("Role name is required.");
  }

  const code = (input.code.trim() || name)
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "");

  if (!code) {
    throw new Error("Role code is required.");
  }

  return repository.createRole({
    code,
    name,
    description: input.description?.trim() || undefined,
  });
}

export async function createPermissionModuleUseCase(
  input: CreateModuleInput,
  repository: PermissionsRepository,
): Promise<ModuleNode> {
  const name = input.name.trim();
  if (!name) {
    throw new Error("Module name is required.");
  }

  const code = (
    input.code.trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, "_")
  ).replace(/^_+|_+$/g, "");
  if (!code) {
    throw new Error("Module code is required.");
  }

  if (input.level === "sub_module" && !input.parent_id) {
    throw new Error("Please choose a parent Module for this Sub-Module.");
  }

  const actions = Array.from(
    new Set(["view" as const, ...input.available_actions]),
  );
  return repository.createModule({
    ...input,
    name,
    code,
    parent_id: input.level === "module" ? null : input.parent_id,
    available_actions: actions,
  });
}

export async function deletePermissionModuleUseCase(
  id: string,
  repository: PermissionsRepository,
): Promise<void> {
  return repository.deleteModule(id);
}

export async function updateRolePermissionUseCase(
  params: {
    roleCode: string;
    module: ModuleNode;
    flags: Partial<PermissionFlags>;
  },
  repository: PermissionsRepository,
): Promise<RolePermission> {
  const sanitized = sanitizePermissionFlags(
    params.flags,
    params.module.available_actions,
  );
  return repository.upsertRolePermission({
    roleCode: params.roleCode,
    moduleId: params.module.id,
    flags: sanitized,
  });
}
