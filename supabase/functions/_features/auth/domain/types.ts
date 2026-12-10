export type UserRole = string;
export type UserStatus = 'active' | 'inactive';

export interface AuthenticatedPrincipal {
  id: string;
  username: string | null;
  email: string | null;
  appRole: string | null;
  profileRole: UserRole | null;
  status: UserStatus | null;
}

export interface LoginWithUsernameInput {
  username?: string;
  password?: string;
}

export interface LoginSessionPayload {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
}
