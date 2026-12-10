import { ValidationError } from '../../../_shared/domain/errors.ts';
import type { UserRole, UserStatus } from '../../auth/domain/types.ts';

export type SexOption = 'male' | 'female' | 'other';

const VALID_STATUSES: ReadonlySet<UserStatus> = new Set(['active', 'inactive']);
const VALID_SEXES: ReadonlySet<SexOption> = new Set(['male', 'female', 'other']);
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export interface ProfileRecord {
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

export interface CreateProfileInput {
  username?: string;
  password?: string;
  last_name?: string;
  first_name?: string;
  middle_name?: string | null;
  suffix?: string | null;
  email?: string | null;
  contact_number?: string | null;
  address?: string;
  sex?: string;
  birthdate?: string;
  place_of_birth?: string | null;
  profile_image?: string | null;
  role?: string;
  status?: string;
  actorId: string;
}

export interface ValidatedCreateProfile {
  username: string;
  password: string;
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
  created_by: string;
  updated_by: string;
}

export interface UpdateProfileInput {
  id?: string;
  username?: string;
  last_name?: string;
  first_name?: string;
  middle_name?: string | null;
  suffix?: string | null;
  email?: string | null;
  contact_number?: string | null;
  address?: string;
  sex?: string;
  birthdate?: string;
  place_of_birth?: string | null;
  profile_image?: string | null;
  role?: string;
  status?: string;
  actorId: string;
}

export interface ValidatedUpdateProfile {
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
  updated_by: string;
}

function normalizeOptional(value?: string | null): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,}$/;

function validateCoreFields(input: Omit<CreateProfileInput, 'password' | 'actorId'>) {
  const username = input.username?.trim() ?? '';
  if (!USERNAME_PATTERN.test(username)) {
    throw new ValidationError(
      'Username must be at least 3 characters and contain only letters, numbers, and underscores (_), with no spaces.',
    );
  }

  const lastName = input.last_name?.trim() ?? '';
  if (!lastName) {
    throw new ValidationError('Last name is required.');
  }

  const firstName = input.first_name?.trim() ?? '';
  if (!firstName) {
    throw new ValidationError('First name is required.');
  }

  const address = input.address?.trim() ?? '';
  if (!address) {
    throw new ValidationError('Address is required.');
  }

  const sex = input.sex?.trim().toLowerCase() as SexOption;
  if (!sex || !VALID_SEXES.has(sex)) {
    throw new ValidationError('Sex is required (male, female, or other).');
  }

  const birthdate = input.birthdate?.trim() ?? '';
  if (!DATE_PATTERN.test(birthdate)) {
    throw new ValidationError('Birthdate is required in YYYY-MM-DD format.');
  }

  const role = input.role?.trim().toLowerCase() || 'staff';
  const status =
    input.status && VALID_STATUSES.has(input.status as UserStatus) ? (input.status as UserStatus) : 'active';

  return {
    username,
    last_name: lastName,
    first_name: firstName,
    middle_name: normalizeOptional(input.middle_name),
    suffix: normalizeOptional(input.suffix),
    email: normalizeOptional(input.email),
    contact_number: normalizeOptional(input.contact_number),
    address,
    sex,
    birthdate,
    place_of_birth: normalizeOptional(input.place_of_birth),
    profile_image: normalizeOptional(input.profile_image),
    role,
    status,
  };
}

export function validateCreateProfile(input: CreateProfileInput): ValidatedCreateProfile {
  const core = validateCoreFields(input);
  const password = input.password ?? '';
  if (password.length < 8) {
    throw new ValidationError('Password must be at least 8 characters.');
  }

  return {
    ...core,
    password,
    created_by: input.actorId,
    updated_by: input.actorId,
  };
}

export function validateUpdateProfile(input: UpdateProfileInput): ValidatedUpdateProfile {
  const id = input.id?.trim() ?? '';
  if (!id) {
    throw new ValidationError('Profile id is required.');
  }

  const core = validateCoreFields(input);
  return {
    id,
    ...core,
    updated_by: input.actorId,
  };
}
