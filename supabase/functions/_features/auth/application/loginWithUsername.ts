import { ValidationError } from '../../../_shared/domain/errors.ts';
import { assertSuperadminPrincipal } from '../domain/superadminPolicy.ts';
import type { IdentityProvider, UsernameAuthResult } from '../domain/identityProvider.ts';
import type { LoginWithUsernameInput } from '../domain/types.ts';

const USERNAME_PATTERN = /^[A-Za-z0-9_]+$/;

export async function loginWithUsernameUseCase(
  input: LoginWithUsernameInput,
  identityProvider: IdentityProvider,
): Promise<UsernameAuthResult> {
  const username = input.username?.trim() ?? '';
  const password = input.password ?? '';

  if (!username || !password) {
    throw new ValidationError('Username and password are required.');
  }

  if (!USERNAME_PATTERN.test(username)) {
    throw new ValidationError('Username may only contain letters, numbers, and underscores (_), with no spaces.');
  }

  const result = await identityProvider.authenticateWithUsername(username, password);
  assertSuperadminPrincipal(result.principal);
  return result;
}
