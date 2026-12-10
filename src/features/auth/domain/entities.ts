export type UserRole = string;
export type UserStatus = 'active' | 'inactive';

export interface AuthUser {
  id: string;
  username: string | null;
  email: string | null;
  appRole: string | null;
}

export interface UserAccountAccess {
  username: string | null;
  role: UserRole | null;
  status: UserStatus | null;
}

export interface AuthSession {
  user: AuthUser;
}

export interface SignInCredentials {
  username: string;
  password: string;
}
