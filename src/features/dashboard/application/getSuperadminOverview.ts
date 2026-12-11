import { AdminOverview } from "../../../shared/domain/dashboard/entities";
import { DashboardRepository } from "../../../shared/domain/dashboard/repository";

export async function getSuperadminOverview(
  repository: DashboardRepository,
): Promise<AdminOverview> {
  return repository.fetchOverview();
}
