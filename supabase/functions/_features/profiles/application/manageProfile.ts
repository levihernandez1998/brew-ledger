import { ValidationError } from '../../../_shared/domain/errors.ts';
import type { UserStatus } from '../../auth/domain/types.ts';
import {
  validateCreateProfile,
  validateUpdateProfile,
  type CreateProfileInput,
  type ProfileRecord,
  type UpdateProfileInput,
} from '../domain/profile.ts';
import type { ProfileRepository } from '../domain/repository.ts';

export async function createProfileUseCase(
  input: CreateProfileInput,
  repository: ProfileRepository,
): Promise<ProfileRecord> {
  const validated = validateCreateProfile(input);
  const created = await repository.create(validated);

  await repository.recordAudit({
    actorId: input.actorId,
    action: 'created',
    targetId: created.id,
    metadata: {
      username: created.username,
      role: created.role,
      status: created.status,
    },
  });

  return created;
}

export async function updateProfileUseCase(
  input: UpdateProfileInput,
  repository: ProfileRepository,
): Promise<ProfileRecord> {
  const validated = validateUpdateProfile(input);
  const updated = await repository.update(validated);

  await repository.recordAudit({
    actorId: input.actorId,
    action: 'edited',
    targetId: updated.id,
    metadata: {
      username: updated.username,
      role: updated.role,
      status: updated.status,
    },
  });

  return updated;
}

export async function setProfileStatusUseCase(
  params: { id?: string; status?: string; actorId: string },
  repository: ProfileRepository,
): Promise<ProfileRecord> {
  const id = params.id?.trim() ?? '';
  if (!id) {
    throw new ValidationError('Profile id is required.');
  }

  if (params.status !== 'active' && params.status !== 'inactive') {
    throw new ValidationError('Status must be active or inactive.');
  }

  if (id === params.actorId && params.status === 'inactive') {
    throw new ValidationError('You cannot deactivate your own active superadmin session.');
  }

  const status: UserStatus = params.status;
  const updated = await repository.updateStatus(id, status, params.actorId);

  await repository.recordAudit({
    actorId: params.actorId,
    action: status === 'active' ? 'activated' : 'deactivated',
    targetId: updated.id,
    metadata: {
      username: updated.username,
      status: updated.status,
    },
  });

  return updated;
}

export async function deleteProfileUseCase(
  params: { id?: string; actorId: string },
  repository: ProfileRepository,
): Promise<void> {
  const id = params.id?.trim() ?? '';
  if (!id) {
    throw new ValidationError('Profile id is required.');
  }

  if (id === params.actorId) {
    throw new ValidationError('You cannot delete your own active superadmin account.');
  }

  await repository.delete(id);

  await repository.recordAudit({
    actorId: params.actorId,
    action: 'deleted',
    targetId: id,
    metadata: {},
  });
}
