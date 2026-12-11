import type { AdminOverview } from './entities';

export interface DashboardRepository {
  fetchOverview(): Promise<AdminOverview>;
}
