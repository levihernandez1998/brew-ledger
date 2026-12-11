import type { AuthSession } from "../../../shared/domain/auth/entities";
import { assertSuperadminAccess } from "../../../shared/domain/auth/policies";
import type { AuthRepository } from "../../../shared/domain/auth/repository";

export async function verifySuperadminSession(
  session: AuthSession | null,
  repository: AuthRepository,
): Promise<AuthSession | null> {
  if (!session) {
    return null;
  }

  const access = await repository.getAccountAccess(session.user.id);
  const enrichedSession: AuthSession = {
    user: {
      ...session.user,
      username: access.username ?? session.user.username,
    },
  };

  try {
    assertSuperadminAccess(enrichedSession.user, access);
    return enrichedSession;
  } catch (err) {
    await repository.signOut();
    throw err;
  }
}
