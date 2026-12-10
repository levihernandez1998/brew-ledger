import type { AuthRepository } from '../domain/repository';

export async function signOutUser(repository: AuthRepository): Promise<void> {
  await repository.signOut();
}
