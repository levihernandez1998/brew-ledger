import { errorToHttpResponse, jsonResponse, optionsResponse } from '../_shared/infrastructure/http.ts';
import { authorizeSuperadmin } from '../_features/auth/application/authorizeSuperadmin.ts';
import { SupabaseIdentityProvider } from '../_features/auth/infrastructure/supabaseIdentityProvider.ts';
import {
  createProfileUseCase,
  deleteProfileUseCase,
  setProfileStatusUseCase,
  updateProfileUseCase,
} from '../_features/profiles/application/manageProfile.ts';
import { PostgresProfileRepository } from '../_features/profiles/infrastructure/postgresProfileRepository.ts';

interface ManageProfileBody {
  mode?: 'create' | 'edit' | 'status' | 'delete';
  id?: string;
  username?: string;
  password?: string;
  last_name?: string;
  first_name?: string;
  middle_name?: string | null;
  suffix?: string | null;
  email?: string | null;
  contact_number?: string | null;
  address?: string;
  sex?: string;
  birthdate?: string;
  place_of_birth?: string | null;
  profile_image?: string | null;
  role?: string;
  status?: string;
}

const identityProvider = new SupabaseIdentityProvider();
const profileRepository = new PostgresProfileRepository();

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return optionsResponse();
  }

  if (req.method !== 'POST' && req.method !== 'PATCH' && req.method !== 'DELETE') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  try {
    const principal = await authorizeSuperadmin(req.headers.get('Authorization'), identityProvider);
    const body = (await req.json()) as ManageProfileBody;

    if (req.method === 'DELETE' || body.mode === 'delete') {
      await deleteProfileUseCase({ id: body.id, actorId: principal.id }, profileRepository);
      return jsonResponse({ deleted: true, id: body.id }, 200);
    }

    if (body.mode === 'status') {
      const profile = await setProfileStatusUseCase(
        { id: body.id, status: body.status, actorId: principal.id },
        profileRepository,
      );
      return jsonResponse({ profile }, 200);
    }

    if (req.method === 'PATCH' || body.mode === 'edit') {
      const profile = await updateProfileUseCase(
        { ...body, actorId: principal.id },
        profileRepository,
      );
      return jsonResponse({ profile }, 200);
    }

    const profile = await createProfileUseCase(
      { ...body, actorId: principal.id },
      profileRepository,
    );
    return jsonResponse({ profile }, 201);
  } catch (err) {
    return errorToHttpResponse(err);
  }
});
