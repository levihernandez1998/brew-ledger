import type { UserRole, UserStatus } from '../../auth/domain/entities';

export type SexOption = 'male' | 'female' | 'other';

export interface Profile {
  id: string;
  username: string;
  last_name: string;
  first_name: string;
  middle_name: string | null;
  suffix: string | null;
  email: string | null;
  contact_number: string | null;
  address: string;
  sex: SexOption;
  birthdate: string;
  place_of_birth: string | null;
  profile_image: string | null;
  role: UserRole;
  status: UserStatus;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProfileFormValues {
  username: string;
  password?: string;
  last_name: string;
  first_name: string;
  middle_name: string;
  suffix: string;
  email: string;
  contact_number: string;
  address: string;
  sex: SexOption;
  birthdate: string;
  place_of_birth: string;
  profile_image: string;
  role: UserRole;
  status: UserStatus;
}

export function formatProfileFullName(profile: Pick<Profile, 'first_name' | 'middle_name' | 'last_name' | 'suffix'>): string {
  const middle = profile.middle_name ? ` ${profile.middle_name}` : '';
  const suffix = profile.suffix ? ` ${profile.suffix}` : '';
  return `${profile.last_name}, ${profile.first_name}${middle}${suffix}`;
}
