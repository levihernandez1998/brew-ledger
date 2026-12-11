import type { ProfileFormValues } from './entities';

const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,}$/;

export function validateProfileForm(values: ProfileFormValues, isCreate: boolean): ProfileFormValues {
  const username = values.username.trim();
  if (!USERNAME_PATTERN.test(username)) {
    throw new Error(
      'Username must be at least 3 characters and contain only letters, numbers, and underscores (_), with no spaces.',
    );
  }

  if (isCreate && (!values.password || values.password.length < 8)) {
    throw new Error('Password is required (minimum 8 characters) when creating a user.');
  }

  const lastName = values.last_name.trim();
  if (!lastName) {
    throw new Error('Last name is required.');
  }

  const firstName = values.first_name.trim();
  if (!firstName) {
    throw new Error('First name is required.');
  }

  const address = values.address.trim();
  if (!address) {
    throw new Error('Address is required.');
  }

  if (!values.birthdate.trim()) {
    throw new Error('Birthdate is required.');
  }

  return {
    ...values,
    username,
    last_name: lastName,
    first_name: firstName,
    middle_name: values.middle_name.trim(),
    suffix: values.suffix.trim(),
    email: values.email.trim(),
    contact_number: values.contact_number.trim(),
    address,
    place_of_birth: values.place_of_birth.trim(),
    profile_image: values.profile_image.trim(),
  };
}
