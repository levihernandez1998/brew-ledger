import type { UserStatus } from '../../auth/domain/entities';
import type { Profile, ProfileFormValues } from './entities';

export interface ProfileManagementRepository {
  create(values: ProfileFormValues): Promise<Profile>;
  update(id: string, values: ProfileFormValues): Promise<Profile>;
  setStatus(id: string, status: UserStatus): Promise<Profile>;
  remove(id: string): Promise<void>;
}
