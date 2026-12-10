import { createServiceSupabaseClient } from '../../../_shared/infrastructure/supabaseClients.ts';
import type { ModuleRecord, RolePermissionRecord, RoleRecord } from '../../permissions/domain/types.ts';
import type { AuditLogItem, ProfileSummary } from '../domain/overview.ts';
import type { DashboardReadRepository, DashboardSnapshot } from '../domain/repository.ts';

const PROFILE_SELECT_FIELDS = [
  'id',
  'username',
  'last_name',
  'first_name',
  'middle_name',
  'suffix',
  'email',
  'contact_number',
  'address',
  'sex',
  'birthdate',
  'place_of_birth',
  'profile_image',
  'role',
  'status',
  'created_by',
  'updated_by',
  'created_at',
  'updated_at',
].join(', ');

export class PostgresDashboardRepository implements DashboardReadRepository {
  private readonly client = createServiceSupabaseClient();

  async fetchSnapshot(auditLimit = 20): Promise<DashboardSnapshot> {
    const [profilesRes, rolesRes, modulesRes, permsRes, auditRes] = await Promise.all([
      this.client
        .from('profiles')
        .select(PROFILE_SELECT_FIELDS)
        .order('created_at', { ascending: false }),
      this.client
        .from('roles')
        .select('*')
        .order('is_system', { ascending: false })
        .order('name'),
      this.client
        .from('modules')
        .select('*')
        .order('sort_order')
        .order('name'),
      this.client.from('role_permissions').select('*'),
      this.client
        .from('audit_logs')
        .select('id, actor_id, action, target_table, target_id, metadata, created_at')
        .order('created_at', { ascending: false })
        .limit(auditLimit),
    ]);

    if (profilesRes.error) throw new Error(profilesRes.error.message);
    if (rolesRes.error) throw new Error(rolesRes.error.message);
    if (modulesRes.error) throw new Error(modulesRes.error.message);
    if (permsRes.error) throw new Error(permsRes.error.message);
    if (auditRes.error) throw new Error(auditRes.error.message);

    return {
      profiles: (profilesRes.data ?? []) as unknown as ProfileSummary[],
      roles: (rolesRes.data ?? []) as RoleRecord[],
      modules: (modulesRes.data ?? []) as ModuleRecord[],
      rolePermissions: (permsRes.data ?? []) as RolePermissionRecord[],
      auditLogs: (auditRes.data ?? []) as AuditLogItem[],
    };
  }
}
