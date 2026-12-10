import { SupabaseAuthRepository } from '../features/auth/infrastructure/supabaseAuthRepository';
import { EdgeDashboardRepository } from '../features/dashboard/infrastructure/edgeDashboardRepository';
import { EdgePermissionsRepository } from '../features/permissions/infrastructure/edgePermissionsRepository';
import { EdgeProfileRepository } from '../features/profiles/infrastructure/edgeProfileRepository';
import { CapacitorCameraAdapter } from '../shared/infrastructure/capacitorCameraAdapter';

export const appContainer = {
  authRepository: new SupabaseAuthRepository(),
  dashboardRepository: new EdgeDashboardRepository(),
  profileRepository: new EdgeProfileRepository(),
  permissionsRepository: new EdgePermissionsRepository(),
  cameraPort: new CapacitorCameraAdapter(),
} as const;
