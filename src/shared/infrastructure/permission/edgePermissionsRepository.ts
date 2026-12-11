import { supabaseClient } from "../supabase/supabaseClient";
import type {
  CreateModuleInput,
  CreateRoleInput,
  ModuleNode,
  PermissionFlags,
  RoleDefinition,
  RolePermission,
} from "../../domain/permission/entities";
import type { PermissionsRepository } from "../../domain/permission/repository";

export class EdgePermissionsRepository implements PermissionsRepository {
  private async invoke<T>(
    method: "POST" | "PATCH" | "DELETE",
    body: Record<string, unknown>,
  ): Promise<T> {
    if (!supabaseClient) {
      throw new Error("Supabase environment variables are not configured.");
    }

    const { data, error } = await supabaseClient.functions.invoke<T>(
      "manage-permissions",
      {
        method,
        body,
      },
    );

    if (error) {
      throw new Error(
        error.message || "Failed to invoke manage-permissions Edge Function.",
      );
    }

    if (!data) {
      throw new Error(
        "Empty response received from manage-permissions Edge Function.",
      );
    }

    return data;
  }

  async createRole(input: CreateRoleInput): Promise<RoleDefinition> {
    const res = await this.invoke<{ role: RoleDefinition }>("POST", {
      kind: "role",
      ...input,
    });
    return res.role;
  }

  async createModule(input: CreateModuleInput): Promise<ModuleNode> {
    const res = await this.invoke<{ module: ModuleNode }>("POST", {
      kind: "module",
      ...input,
    });
    return res.module;
  }

  async deleteModule(id: string): Promise<void> {
    await this.invoke<{ deleted: boolean }>("DELETE", { id });
  }

  async upsertRolePermission(input: {
    roleCode: string;
    moduleId: string;
    flags: PermissionFlags;
  }): Promise<RolePermission> {
    const res = await this.invoke<{ permission: RolePermission }>("PATCH", {
      kind: "permission",
      role_code: input.roleCode,
      module_id: input.moduleId,
      flags: input.flags,
    });
    return res.permission;
  }
}
