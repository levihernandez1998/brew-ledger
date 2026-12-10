import { errorToHttpResponse, jsonResponse, optionsResponse } from '../_shared/infrastructure/http.ts';
import { loginWithUsernameUseCase } from '../_features/auth/application/loginWithUsername.ts';
import { SupabaseIdentityProvider } from '../_features/auth/infrastructure/supabaseIdentityProvider.ts';

interface AuthLoginBody {
  username?: string;
  password?: string;
}

const identityProvider = new SupabaseIdentityProvider();

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return optionsResponse();
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  try {
    const body = (await req.json()) as AuthLoginBody;
    const result = await loginWithUsernameUseCase(body, identityProvider);
    return jsonResponse(result, 200);
  } catch (err) {
    return errorToHttpResponse(err);
  }
});
