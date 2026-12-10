import { ValidationError } from '../../../_shared/domain/errors.ts';
import { createServiceSupabaseClient } from '../../../_shared/infrastructure/supabaseClients.ts';
import type { UserStatus } from '../../auth/domain/types.ts';
import type { ProfileRecord, ValidatedCreateProfile, ValidatedUpdateProfile } from '../domain/profile.ts';
import type { ProfileAuditPayload, ProfileRepository } from '../domain/repository.ts';

const INACTIVE_BAN_DURATION = '876000h';

export class PostgresProfileRepository implements ProfileRepository {
  private readonly client = createServiceSupabaseClient();

  async create(input: ValidatedCreateProfile): Promise<ProfileRecord> {
    const internalAuthEmail = `${input.username.toLowerCase()}@users.brewledger.local`;

    const { data: authData, error: authError } = await this.client.auth.admin.createUser({
      email: internalAuthEmail,
      password: input.password,
      email_confirm: true,
      app_metadata: { role: input.role },
      user_metadata: {
        username: input.username,
        last_name: input.last_name,
        first_name: input.first_name,
        middle_name: input.middle_name,
        suffix: input.suffix,
        email: input.email,
        contact_number: input.contact_number,
        address: input.address,
        sex: input.sex,
        birthdate: input.birthdate,
        place_of_birth: input.place_of_birth,
        profile_image: input.profile_image,
        status: input.status,
        created_by: input.created_by,
        updated_by: input.updated_by,
      },
    });

    if (authError || !authData.user) {
      throw new ValidationError(authError?.message ?? 'Failed to create auth user.');
    }

    if (input.status === 'inactive') {
      await this.client.auth.admin.updateUserById(authData.user.id, {
        ban_duration: INACTIVE_BAN_DURATION,
      });
    }

    const { data: profile, error: profileError } = await this.client
      .from('profiles')
      .upsert(
        {
          id: authData.user.id,
          username: input.username,
          last_name: input.last_name,
          first_name: input.first_name,
          middle_name: input.middle_name,
          suffix: input.suffix,
          email: input.email,
          contact_number: input.contact_number,
          address: input.address,
          sex: input.sex,
          birthdate: input.birthdate,
          place_of_birth: input.place_of_birth,
          profile_image: input.profile_image,
          role: input.role,
          status: input.status,
          created_by: input.created_by,
          updated_by: input.updated_by,
        },
        { onConflict: 'id' },
      )
      .select()
      .single();

    if (profileError) {
      await this.client.auth.admin.deleteUser(authData.user.id);
      throw new Error(`Failed to persist profile: ${profileError.message}`);
    }

    return profile as ProfileRecord;
  }

  async update(input: ValidatedUpdateProfile): Promise<ProfileRecord> {
    const { data: profile, error: updateError } = await this.client
      .from('profiles')
      .update({
        username: input.username,
        last_name: input.last_name,
        first_name: input.first_name,
        middle_name: input.middle_name,
        suffix: input.suffix,
        email: input.email,
        contact_number: input.contact_number,
        address: input.address,
        sex: input.sex,
        birthdate: input.birthdate,
        place_of_birth: input.place_of_birth,
        profile_image: input.profile_image,
        role: input.role,
        status: input.status,
        updated_by: input.updated_by,
      })
      .eq('id', input.id)
      .select()
      .single();

    if (updateError) {
      throw new ValidationError(updateError.message);
    }

    await this.client.auth.admin.updateUserById(input.id, {
      email: `${input.username.toLowerCase()}@users.brewledger.local`,
      email_confirm: true,
      user_metadata: { username: input.username },
      app_metadata: { role: input.role },
      ban_duration: input.status === 'inactive' ? INACTIVE_BAN_DURATION : 'none',
    });

    return profile as ProfileRecord;
  }

  async updateStatus(id: string, status: UserStatus, updatedBy: string): Promise<ProfileRecord> {
    const { data: profile, error } = await this.client
      .from('profiles')
      .update({
        status,
        updated_by: updatedBy,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new ValidationError(error.message);
    }

    await this.client.auth.admin.updateUserById(id, {
      ban_duration: status === 'inactive' ? INACTIVE_BAN_DURATION : 'none',
    });

    return profile as ProfileRecord;
  }

  async delete(id: string): Promise<void> {
    const { error } = await this.client.auth.admin.deleteUser(id);
    if (error) {
      throw new ValidationError(error.message);
    }
  }

  async recordAudit(payload: ProfileAuditPayload): Promise<void> {
    const { error } = await this.client.from('audit_logs').insert({
      actor_id: payload.actorId,
      action: payload.action,
      target_table: 'profiles',
      target_id: payload.targetId,
      metadata: payload.metadata ?? {},
    });

    if (error) {
      throw new Error(`Failed to record profile audit log: ${error.message}`);
    }
  }
}
