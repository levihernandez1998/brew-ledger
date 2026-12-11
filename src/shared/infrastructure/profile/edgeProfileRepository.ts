import { supabaseClient } from "../supabase/supabaseClient";
import type { UserStatus } from "../../domain/auth/entities";
import type { Profile, ProfileFormValues } from "../../domain/profile/entities";
import type { ProfileManagementRepository } from "../../domain/profile/repository";

export class EdgeProfileRepository implements ProfileManagementRepository {
  private async invoke<T>(
    method: "POST" | "PATCH" | "DELETE",
    body: Record<string, unknown>,
  ): Promise<T> {
    if (!supabaseClient) {
      throw new Error("Supabase environment variables are not configured.");
    }

    const { data, error } = await supabaseClient.functions.invoke<T>(
      "manage-profile",
      {
        method,
        body,
      },
    );

    if (error) {
      throw new Error(
        error.message || "Failed to invoke manage-profile Edge Function.",
      );
    }

    if (!data) {
      throw new Error(
        "Empty response received from manage-profile Edge Function.",
      );
    }

    return data;
  }

  async create(values: ProfileFormValues): Promise<Profile> {
    const res = await this.invoke<{ profile: Profile }>("POST", {
      mode: "create",
      ...values,
    });
    return res.profile;
  }

  async update(id: string, values: ProfileFormValues): Promise<Profile> {
    const res = await this.invoke<{ profile: Profile }>("PATCH", {
      mode: "edit",
      id,
      ...values,
    });
    return res.profile;
  }

  async setStatus(id: string, status: UserStatus): Promise<Profile> {
    const res = await this.invoke<{ profile: Profile }>("PATCH", {
      mode: "status",
      id,
      status,
    });
    return res.profile;
  }

  async remove(id: string): Promise<void> {
    await this.invoke<{ deleted: boolean }>("DELETE", {
      mode: "delete",
      id,
    });
  }
}
