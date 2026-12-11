import { SupabaseAuthRepository } from "../shared/infrastructure/supabase/supabaseAuthRepository";
import { EdgeDashboardRepository } from "../shared/infrastructure/dashboard/edgeDashboardRepository";
import { EdgePermissionsRepository } from "../shared/infrastructure/permission/edgePermissionsRepository";
import { EdgeProfileRepository } from "../shared/infrastructure/profile/edgeProfileRepository";
import { CapacitorCameraAdapter } from "../shared/infrastructure/capacitor/capacitorCameraAdapter";

export const appContainer = {
  authRepository: new SupabaseAuthRepository(),
  dashboardRepository: new EdgeDashboardRepository(),
  profileRepository: new EdgeProfileRepository(),
  permissionsRepository: new EdgePermissionsRepository(),
  cameraPort: new CapacitorCameraAdapter(),
} as const;
