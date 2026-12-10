import { ValidationError } from '../../../_shared/domain/errors.ts';
import {
  sanitizePermissionFlags,
  validateCreateModule,
  validateCreateRole,
  type CreateModuleInput,
  type CreateRoleInput,
} from '../domain/permissionEvaluator.ts';
import type { PermissionsRepository } from '../domain/repository.ts';
import type {
  ModuleRecord,
  PermissionFlags,
  PermissionMatrix,
  RolePermissionRecord,
  RoleRecord,
} from '../domain/types.ts';

export async function getPermissionMatrixUseCase(repository: PermissionsRepository): Promise<PermissionMatrix> {
  return repository.fetchMatrix();
}

export async function createRoleUseCase(
  input: CreateRoleInput & { actorId: string },
  repository: PermissionsRepository,
): Promise<RoleRecord> {
  const validated = validateCreateRole(input);
  const role = await repository.createRole({ ...validated, actorId: input.actorId });

  await repository.recordAudit({
    actorId: input.actorId,
    action: 'created',
    targetTable: 'roles',
    targetId: null,
    metadata: { code: role.code, name: role.name },
  });

  return role;
}

export async function createModuleUseCase(
  input: CreateModuleInput & { actorId: string },
  repository: PermissionsRepository,
): Promise<ModuleRecord> {
  const validated = validateCreateModule(input);

  if (validated.level === 'sub_module' && validated.parent_id) {
    const parent = await repository.findModuleById(validated.parent_id);
    if (!parent || parent.level !== 'module') {
      throw new ValidationError('Selected parent_id must reference a top-level Module.');
    }
  }

  const created = await repository.createModule({ ...validated, actorId: input.actorId });

  await repository.recordAudit({
    actorId: input.actorId,
    action: 'created',
    targetTable: 'modules',
    targetId: created.id,
    metadata: { code: created.code, level: created.level, parent_id: created.parent_id },
  });

  return created;
}

export async function deleteModuleUseCase(
  params: { id?: string; actorId: string },
  repository: PermissionsRepository,
): Promise<void> {
  const id = params.id?.trim() ?? '';
  if (!id) {
    throw new ValidationError('Module id is required.');
  }

  const existing = await repository.findModuleById(id);
  if (!existing) {
    throw new ValidationError('Module not found.');
  }
  if (existing.code === 'dashboard') {
    throw new ValidationError('The initial Dashboard module cannot be deleted.');
  }

  await repository.deleteModule(id);

  await repository.recordAudit({
    actorId: params.actorId,
    action: 'deleted',
    targetTable: 'modules',
    targetId: id,
    metadata: { code: existing.code, level: existing.level },
  });
}

export async function upsertRolePermissionUseCase(
  input: {
    role_code?: string;
    module_id?: string;
    flags?: Partial<PermissionFlags>;
    actorId: string;
  },
  repository: PermissionsRepository,
): Promise<RolePermissionRecord> {
  const roleCode = input.role_code?.trim().toLowerCase() ?? '';
  const moduleId = input.module_id?.trim() ?? '';
  if (!roleCode || !moduleId) {
    throw new ValidationError('role_code and module_id are required.');
  }

  const module = await repository.findModuleById(moduleId);
  if (!module) {
    throw new ValidationError('Target module was not found.');
  }

  const sanitized = sanitizePermissionFlags(input.flags ?? {}, module.available_actions);
  const updated = await repository.upsertRolePermission({
    roleCode,
    moduleId,
    flags: sanitized,
    actorId: input.actorId,
  });

  await repository.recordAudit({
    actorId: input.actorId,
    action: 'edited',
    targetTable: 'role_permissions',
    targetId: updated.id,
    metadata: {
      role_code: roleCode,
      module_code: module.code,
      ...sanitized,
    },
  });

  return updated;
}
