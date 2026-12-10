import { errorToHttpResponse, jsonResponse, optionsResponse } from '../_shared/infrastructure/http.ts';
import { authorizeSuperadmin } from '../_features/auth/application/authorizeSuperadmin.ts';
import { SupabaseIdentityProvider } from '../_features/auth/infrastructure/supabaseIdentityProvider.ts';
import {
  createModuleUseCase,
  createRoleUseCase,
  deleteModuleUseCase,
  getPermissionMatrixUseCase,
  upsertRolePermissionUseCase,
} from '../_features/permissions/application/managePermissions.ts';
import { PostgresPermissionsRepository } from '../_features/permissions/infrastructure/postgresPermissionsRepository.ts';
import type { PermissionFlags } from '../_features/permissions/domain/types.ts';

interface ManagePermissionsBody {
  kind?: 'role' | 'module' | 'permission';
  id?: string;
  code?: string;
  name?: string;
  description?: string | null;
  parent_id?: string | null;
  level?: string;
  available_actions?: string[];
  sort_order?: number;
  role_code?: string;
  module_id?: string;
  flags?: Partial<PermissionFlags>;
}

const identityProvider = new SupabaseIdentityProvider();
const permissionsRepository = new PostgresPermissionsRepository();

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return optionsResponse();
  }

  try {
    const principal = await authorizeSuperadmin(req.headers.get('Authorization'), identityProvider);

    if (req.method === 'GET') {
      const matrix = await getPermissionMatrixUseCase(permissionsRepository);
      return jsonResponse(matrix, 200);
    }

    const body = (await req.json()) as ManagePermissionsBody;

    if (req.method === 'DELETE') {
      await deleteModuleUseCase({ id: body.id, actorId: principal.id }, permissionsRepository);
      return jsonResponse({ deleted: true, id: body.id }, 200);
    }

    if (req.method === 'PATCH' || body.kind === 'permission') {
      const permission = await upsertRolePermissionUseCase(
        {
          role_code: body.role_code,
          module_id: body.module_id,
          flags: body.flags,
          actorId: principal.id,
        },
        permissionsRepository,
      );
      return jsonResponse({ permission }, 200);
    }

    if (req.method === 'POST') {
      if (body.kind === 'role') {
        const role = await createRoleUseCase(
          {
            code: body.code,
            name: body.name,
            description: body.description,
            actorId: principal.id,
          },
          permissionsRepository,
        );
        return jsonResponse({ role }, 201);
      }

      const module = await createModuleUseCase(
        {
          parent_id: body.parent_id,
          code: body.code,
          name: body.name,
          level: body.level,
          available_actions: body.available_actions,
          sort_order: body.sort_order,
          actorId: principal.id,
        },
        permissionsRepository,
      );
      return jsonResponse({ module }, 201);
    }

    return jsonResponse({ error: 'Method not allowed' }, 405);
  } catch (err) {
    return errorToHttpResponse(err);
  }
});
