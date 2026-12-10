import { ValidationError } from '../../../_shared/domain/errors.ts';
import { createServiceSupabaseClient } from '../../../_shared/infrastructure/supabaseClients.ts';
import type { ValidatedCreateModule } from '../domain/permissionEvaluator.ts';
import type { PermissionsAuditPayload, PermissionsRepository } from '../domain/repository.ts';
import type {
  ModuleRecord,
  PermissionFlags,
  PermissionMatrix,
  RolePermissionRecord,
  RoleRecord,
} from '../domain/types.ts';

export class PostgresPermissionsRepository implements PermissionsRepository {
  private readonly client = createServiceSupabaseClient();

  async fetchMatrix(): Promise<PermissionMatrix> {
    const [rolesRes, modulesRes, permsRes] = await Promise.all([
      this.client.from('roles').select('*').order('is_system', { ascending: false }).order('name'),
      this.client.from('modules').select('*').order('sort_order').order('name'),
      this.client.from('role_permissions').select('*'),
    ]);

    if (rolesRes.error) throw new Error(rolesRes.error.message);
    if (modulesRes.error) throw new Error(modulesRes.error.message);
    if (permsRes.error) throw new Error(permsRes.error.message);

    return {
      roles: (rolesRes.data ?? []) as RoleRecord[],
      modules: (modulesRes.data ?? []) as ModuleRecord[],
      rolePermissions: (permsRes.data ?? []) as RolePermissionRecord[],
    };
  }

  async findModuleById(id: string): Promise<ModuleRecord | null> {
    const { data, error } = await this.client.from('modules').select('*').eq('id', id).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as ModuleRecord | null) ?? null;
  }

  async createRole(input: {
    code: string;
    name: string;
    description: string | null;
    actorId: string;
  }): Promise<RoleRecord> {
    const { data, error } = await this.client
      .from('roles')
      .insert({
        code: input.code,
        name: input.name,
        description: input.description,
        is_system: false,
        created_by: input.actorId,
        updated_by: input.actorId,
      })
      .select()
      .single();

    if (error) throw new ValidationError(error.message);
    return data as RoleRecord;
  }

  async createModule(input: ValidatedCreateModule & { actorId: string }): Promise<ModuleRecord> {
    const { data, error } = await this.client
      .from('modules')
      .insert({
        parent_id: input.parent_id,
        code: input.code,
        name: input.name,
        level: input.level,
        available_actions: input.available_actions,
        sort_order: input.sort_order,
        created_by: input.actorId,
        updated_by: input.actorId,
      })
      .select()
      .single();

    if (error) throw new ValidationError(error.message);
    return data as ModuleRecord;
  }

  async deleteModule(id: string): Promise<void> {
    const { error } = await this.client.from('modules').delete().eq('id', id);
    if (error) throw new ValidationError(error.message);
  }

  async upsertRolePermission(input: {
    roleCode: string;
    moduleId: string;
    flags: PermissionFlags;
    actorId: string;
  }): Promise<RolePermissionRecord> {
    const { data, error } = await this.client
      .from('role_permissions')
      .upsert(
        {
          role_code: input.roleCode,
          module_id: input.moduleId,
          can_view: input.flags.can_view,
          can_add: input.flags.can_add,
          can_edit: input.flags.can_edit,
          can_delete: input.flags.can_delete,
          can_access: input.flags.can_access,
          created_by: input.actorId,
          updated_by: input.actorId,
        },
        { onConflict: 'role_code,module_id' },
      )
      .select()
      .single();

    if (error) throw new ValidationError(error.message);
    return data as RolePermissionRecord;
  }

  async recordAudit(payload: PermissionsAuditPayload): Promise<void> {
    const { error } = await this.client.from('audit_logs').insert({
      actor_id: payload.actorId,
      action: payload.action,
      target_table: payload.targetTable,
      target_id: payload.targetId,
      metadata: payload.metadata ?? {},
    });

    if (error) {
      throw new Error(`Failed to record permissions audit log: ${error.message}`);
    }
  }
}
