import { UserStatus } from "../../../shared/domain/auth/entities";
import type {
  Profile,
  ProfileFormValues,
} from "../../../shared/domain/profile/entities";
import type { ProfileManagementRepository } from "../../../shared/domain/profile/repository";
import { validateProfileForm } from "../../../shared/domain/profile/validation";

export async function createUserProfile(
  values: ProfileFormValues,
  repository: ProfileManagementRepository,
): Promise<Profile> {
  const validated = validateProfileForm(values, true);
  return repository.create(validated);
}

export async function updateUserProfile(
  id: string,
  values: ProfileFormValues,
  repository: ProfileManagementRepository,
): Promise<Profile> {
  const validated = validateProfileForm(values, false);
  return repository.update(id, validated);
}

export async function setUserProfileStatus(
  id: string,
  status: UserStatus,
  repository: ProfileManagementRepository,
): Promise<Profile> {
  return repository.setStatus(id, status);
}

export async function deleteUserProfile(
  id: string,
  repository: ProfileManagementRepository,
): Promise<void> {
  return repository.remove(id);
}
