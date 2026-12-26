export type AuthRole = "user" | "admin";
export type AuthUserStatus =
  | "active"
  | "inactive"
  | "suspended"
  | "pending_verification";

export interface AuthUser {
  id: string;
  email: string;
  role: AuthRole;
  status: AuthUserStatus;
  is_email_verified: boolean;
}

export interface BackendAuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: "bearer";
  expires_in: number;
  user: AuthUser;
}

export interface AuthSession {
  accessToken: string;
  expiresIn: number;
  user: AuthUser;
}
