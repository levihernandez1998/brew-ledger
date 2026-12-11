import { useCallback, useEffect, useState } from "react";
import { getSuperadminOverview } from "../application/getSuperadminOverview";
import {
  addModuleToOverview,
  addRoleToOverview,
  removeModuleFromOverview,
  removeProfileFromOverview,
  upsertProfileInOverview,
  upsertRolePermissionInOverview,
} from "../../../shared/domain/dashboard/metrics";
import { DashboardRepository } from "../../../shared/domain/dashboard/repository";
import { AdminOverview } from "../../../shared/domain/dashboard/entities";
import type { Profile } from "../../../shared/domain/profile/entities";
import type {
  ModuleNode,
  RoleDefinition,
  RolePermission,
} from "../../../shared/domain/permission/entities";

export function useSuperadminOverview(repository: DashboardRepository) {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getSuperadminOverview(repository);
      setOverview(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load dashboard metrics.",
      );
    } finally {
      setLoading(false);
    }
  }, [repository]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const handleProfileSaved = useCallback(
    (profile: Profile) => {
      setOverview((prev) =>
        prev ? upsertProfileInOverview(prev, profile) : prev,
      );
      void reload();
    },
    [reload],
  );

  const handleProfileDeleted = useCallback(
    (id: string) => {
      setOverview((prev) =>
        prev ? removeProfileFromOverview(prev, id) : prev,
      );
      void reload();
    },
    [reload],
  );

  const handleRoleCreated = useCallback(
    (role: RoleDefinition) => {
      setOverview((prev) => (prev ? addRoleToOverview(prev, role) : prev));
      void reload();
    },
    [reload],
  );

  const handleModuleCreated = useCallback(
    (module: ModuleNode) => {
      setOverview((prev) => (prev ? addModuleToOverview(prev, module) : prev));
      void reload();
    },
    [reload],
  );

  const handleModuleDeleted = useCallback(
    (id: string) => {
      setOverview((prev) => (prev ? removeModuleFromOverview(prev, id) : prev));
      void reload();
    },
    [reload],
  );

  const handleRolePermissionSaved = useCallback(
    (permission: RolePermission) => {
      setOverview((prev) =>
        prev ? upsertRolePermissionInOverview(prev, permission) : prev,
      );
      void reload();
    },
    [reload],
  );

  return {
    overview,
    loading,
    error,
    reload,
    handleProfileSaved,
    handleProfileDeleted,
    handleRoleCreated,
    handleModuleCreated,
    handleModuleDeleted,
    handleRolePermissionSaved,
  };
}
