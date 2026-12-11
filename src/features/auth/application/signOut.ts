import type { AuthRepository } from "../../../shared/domain/auth/repository";

export async function signOutUser(repository: AuthRepository): Promise<void> {
  await repository.signOut();
}
