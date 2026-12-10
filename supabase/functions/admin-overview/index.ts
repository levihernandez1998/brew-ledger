import { errorToHttpResponse, jsonResponse, optionsResponse } from '../_shared/infrastructure/http.ts';
import { authorizeSuperadmin } from '../_features/auth/application/authorizeSuperadmin.ts';
import { SupabaseIdentityProvider } from '../_features/auth/infrastructure/supabaseIdentityProvider.ts';
import { getAdminOverviewUseCase } from '../_features/dashboard/application/getAdminOverview.ts';
import { PostgresDashboardRepository } from '../_features/dashboard/infrastructure/postgresDashboardRepository.ts';

const identityProvider = new SupabaseIdentityProvider();
const dashboardRepository = new PostgresDashboardRepository();

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return optionsResponse();
  }

  if (req.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  try {
    const principal = await authorizeSuperadmin(req.headers.get('Authorization'), identityProvider);
    const overview = await getAdminOverviewUseCase(principal, dashboardRepository);
    return jsonResponse(overview, 200);
  } catch (err) {
    return errorToHttpResponse(err);
  }
});
