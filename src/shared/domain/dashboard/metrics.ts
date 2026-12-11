import type {
  ModuleNode,
  RoleDefinition,
  RolePermission,
} from "../permission/entities";
import type { Profile } from "../profile/entities";
import type { AdminOverview } from "./entities";
import { evaluatePermissionTree } from "../permission/evaluator";

export function upsertProfileInOverview(
  overview: AdminOverview,
  profile: Profile,
): AdminOverview {
  const exists = overview.profiles.some((item) => item.id === profile.id);
  const updatedProfiles = exists
    ? overview.profiles.map((item) => (item.id === profile.id ? profile : item))
    : [profile, ...overview.profiles];

  return {
    ...overview,
    metrics: {
      ...overview.metrics,
      totalUsers: updatedProfiles.length,
      activeUsersCount: updatedProfiles.filter(
        (item) => item.status === "active",
      ).length,
    },
    profiles: updatedProfiles,
  };
}

export function removeProfileFromOverview(
  overview: AdminOverview,
  id: string,
): AdminOverview {
  const updatedProfiles = overview.profiles.filter((item) => item.id !== id);
  return {
    ...overview,
    metrics: {
      ...overview.metrics,
      totalUsers: updatedProfiles.length,
      activeUsersCount: updatedProfiles.filter(
        (item) => item.status === "active",
      ).length,
    },
    profiles: updatedProfiles,
  };
}

export function addRoleToOverview(
  overview: AdminOverview,
  role: RoleDefinition,
): AdminOverview {
  const updatedRoles = [...overview.roles, role];
  return {
    ...overview,
    metrics: {
      ...overview.metrics,
      rolesCount: updatedRoles.length,
    },
    roles: updatedRoles,
  };
}

export function addModuleToOverview(
  overview: AdminOverview,
  module: ModuleNode,
): AdminOverview {
  const updatedModules = [...overview.modules, module];
  const roleCode = overview.superadmin.role ?? "superadmin";
  return {
    ...overview,
    metrics: {
      ...overview.metrics,
      modulesCount: updatedModules.length,
    },
    modules: updatedModules,
    effectivePermissions: evaluatePermissionTree(
      updatedModules,
      overview.rolePermissions,
      roleCode,
    ),
  };
}

export function removeModuleFromOverview(
  overview: AdminOverview,
  id: string,
): AdminOverview {
  const updatedModules = overview.modules.filter(
    (m) => m.id !== id && m.parent_id !== id,
  );
  const removedIds = new Set(
    overview.modules
      .filter((m) => m.id === id || m.parent_id === id)
      .map((m) => m.id),
  );
  const updatedPermissions = overview.rolePermissions.filter(
    (rp) => !removedIds.has(rp.module_id),
  );
  const roleCode = overview.superadmin.role ?? "superadmin";

  return {
    ...overview,
    metrics: {
      ...overview.metrics,
      modulesCount: updatedModules.length,
    },
    modules: updatedModules,
    rolePermissions: updatedPermissions,
    effectivePermissions: evaluatePermissionTree(
      updatedModules,
      updatedPermissions,
      roleCode,
    ),
  };
}

export function upsertRolePermissionInOverview(
  overview: AdminOverview,
  permission: RolePermission,
): AdminOverview {
  const exists = overview.rolePermissions.some((rp) => rp.id === permission.id);
  const updatedPermissions = exists
    ? overview.rolePermissions.map((rp) =>
        rp.id === permission.id ? permission : rp,
      )
    : [...overview.rolePermissions, permission];
  const roleCode = overview.superadmin.role ?? "superadmin";

  return {
    ...overview,
    rolePermissions: updatedPermissions,
    effectivePermissions: evaluatePermissionTree(
      overview.modules,
      updatedPermissions,
      roleCode,
    ),
  };
}
