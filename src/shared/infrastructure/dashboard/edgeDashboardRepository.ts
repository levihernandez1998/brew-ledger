import { supabaseClient } from "../supabase/supabaseClient";
import type { AdminOverview } from "../domain/entities";
import type { DashboardRepository } from "../domain/repository";

export class EdgeDashboardRepository implements DashboardRepository {
  async fetchOverview(): Promise<AdminOverview> {
    if (!supabaseClient) {
      throw new Error("Supabase environment variables are not configured.");
    }

    const { data, error } =
      await supabaseClient.functions.invoke<AdminOverview>("admin-overview", {
        method: "GET",
      });

    if (error) {
      throw new Error(
        error.message || "Failed to invoke admin-overview Edge Function.",
      );
    }

    if (!data) {
      throw new Error(
        "Empty response received from admin-overview Edge Function.",
      );
    }

    return data;
  }
}
