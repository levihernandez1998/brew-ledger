import {
  AuthSession,
  SignInCredentials,
} from "../../../shared/domain/auth/entities";
import { assertSuperadminAccess } from "../../../shared/domain/auth/policies";
import type { AuthRepository } from "../../../shared/domain/auth/repository";

const USERNAME_PATTERN = /^[A-Za-z0-9_]+$/;

export async function signInSuperadmin(
  credentials: SignInCredentials,
  repository: AuthRepository,
): Promise<AuthSession> {
  if (!repository.isConfigured()) {
    throw new Error(
      "Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env before signing in.",
    );
  }

  const username = credentials.username.trim();
  if (!username || !credentials.password) {
    throw new Error("Please enter both your superadmin username and password.");
  }

  if (!USERNAME_PATTERN.test(username)) {
    throw new Error(
      "Username may only contain letters, numbers, and underscores (_), with no spaces.",
    );
  }

  const session = await repository.signInWithUsername({
    username,
    password: credentials.password,
  });

  const access = await repository.getAccountAccess(session.user.id);
  const enrichedSession: AuthSession = {
    user: {
      ...session.user,
      username: access.username ?? session.user.username ?? username,
    },
  };

  try {
    assertSuperadminAccess(enrichedSession.user, access);
  } catch (err) {
    await repository.signOut();
    throw err;
  }

  return enrichedSession;
}
