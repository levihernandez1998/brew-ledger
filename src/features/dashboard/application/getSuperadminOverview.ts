import type { AdminOverview } from '../domain/entities';
import type { DashboardRepository } from '../domain/repository';

export async function getSuperadminOverview(repository: DashboardRepository): Promise<AdminOverview> {
  return repository.fetchOverview();
}
