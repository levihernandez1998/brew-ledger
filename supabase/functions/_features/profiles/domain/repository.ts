import type { AuditAction } from '../../../_shared/domain/audit.ts';
import type { UserStatus } from '../../auth/domain/types.ts';
import type { ProfileRecord, ValidatedCreateProfile, ValidatedUpdateProfile } from './profile.ts';

export interface ProfileAuditPayload {
  actorId: string;
  action: AuditAction;
  targetId: string;
  metadata?: Record<string, unknown>;
}

export interface ProfileRepository {
  create(input: ValidatedCreateProfile): Promise<ProfileRecord>;
  update(input: ValidatedUpdateProfile): Promise<ProfileRecord>;
  updateStatus(id: string, status: UserStatus, updatedBy: string): Promise<ProfileRecord>;
  delete(id: string): Promise<void>;
  recordAudit(payload: ProfileAuditPayload): Promise<void>;
}
