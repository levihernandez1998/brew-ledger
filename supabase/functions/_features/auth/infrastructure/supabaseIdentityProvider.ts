import { ForbiddenError, UnauthorizedError } from '../../../_shared/domain/errors.ts';
import {
  createAnonSupabaseClient,
  createServiceSupabaseClient,
  createUserSupabaseClient,
} from '../../../_shared/infrastructure/supabaseClients.ts';
import type { IdentityProvider, UsernameAuthResult } from '../domain/identityProvider.ts';
import type { AuthenticatedPrincipal, UserRole, UserStatus } from '../domain/types.ts';

export class SupabaseIdentityProvider implements IdentityProvider {
  async resolvePrincipal(authHeader: string | null): Promise<AuthenticatedPrincipal> {
    if (!authHeader) {
      throw new UnauthorizedError('Missing Authorization header.');
    }

    const userClient = createUserSupabaseClient(authHeader);
    const {
      data: { user },
      error: authError,
    } = await userClient.auth.getUser();

    if (authError || !user) {
      throw new UnauthorizedError('Invalid or expired session token.');
    }

    const serviceClient = createServiceSupabaseClient();
    const { data: profile, error: profileError } = await serviceClient
      .from('profiles')
      .select('username, email, role, status')
      .eq('id', user.id)
      .maybeSingle();

    if (profileError) {
      throw new Error(`Failed to verify user profile: ${profileError.message}`);
    }

    return {
      id: user.id,
      username: profile?.username ?? null,
      email: profile?.email ?? null,
      appRole: typeof user.app_metadata?.role === 'string' ? user.app_metadata.role : null,
      profileRole: (profile?.role as UserRole | undefined) ?? null,
      status: (profile?.status as UserStatus | undefined) ?? null,
    };
  }

  async authenticateWithUsername(username: string, password: string): Promise<UsernameAuthResult> {
    const serviceClient = createServiceSupabaseClient();

    const { data: profile, error: profileError } = await serviceClient
      .from('profiles')
      .select('id, username, email, role, status')
      .ilike('username', username)
      .maybeSingle();

    if (profileError) {
      throw new Error(`Unable to look up username: ${profileError.message}`);
    }

    if (!profile) {
      throw new UnauthorizedError('Invalid username or password.');
    }

    if (profile.status !== 'active') {
      throw new ForbiddenError('Account is inactive. Access has been disabled.');
    }

    const { data: authUserData, error: authLookupError } = await serviceClient.auth.admin.getUserById(profile.id);
    if (authLookupError || !authUserData?.user) {
      throw new UnauthorizedError('Invalid username or password.');
    }

    let loginEmail = authUserData.user.email ?? null;
    if (!loginEmail) {
      loginEmail = `${profile.username.toLowerCase()}@users.brewledger.local`;
      const { error: repairError } = await serviceClient.auth.admin.updateUserById(profile.id, {
        email: loginEmail,
        email_confirm: true,
      });
      if (repairError) {
        throw new UnauthorizedError('Invalid username or password.');
      }
    }

    const anonClient = createAnonSupabaseClient();
    const { data: signInData, error: signInError } = await anonClient.auth.signInWithPassword({
      email: loginEmail,
      password,
    });

    if (signInError || !signInData.session || !signInData.user) {
      throw new UnauthorizedError('Invalid username or password.');
    }

    return {
      principal: {
        id: signInData.user.id,
        username: profile.username,
        email: profile.email ?? null,
        appRole: typeof signInData.user.app_metadata?.role === 'string' ? signInData.user.app_metadata.role : null,
        profileRole: profile.role as UserRole,
        status: profile.status as UserStatus,
      },
      session: {
        access_token: signInData.session.access_token,
        refresh_token: signInData.session.refresh_token,
        expires_in: signInData.session.expires_in,
        token_type: signInData.session.token_type,
      },
    };
  }
}
