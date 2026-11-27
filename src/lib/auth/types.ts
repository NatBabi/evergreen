export const SESSION_COOKIE_NAME = "evergreen_admin_session";
export const SESSION_MAX_AGE = 30 * 24 * 60 * 60; // 30 days

export interface AdminSession {
  readonly userId: number;
  readonly email: string;
  readonly role: "owner" | "staff";
  readonly mustChangePassword: boolean;
}

export type AdminSessionPayload = AdminSession;

export interface LoginCredentials {
  readonly email: string;
  readonly password: string;
}

export interface AuthGuardOptions {
  readonly allowPendingPassword?: boolean;
  readonly minRole?: "owner" | "staff";
}

export interface ChangePasswordInput {
  readonly newPassword: string;
  readonly confirmPassword: string;
}

export type AuthErrorCode =
  | "UNAUTHORIZED"
  | "PASSWORD_CHANGE_REQUIRED"
  | "INVALID_CREDENTIALS"
  | "ACCOUNT_DISABLED"
  | "VALIDATION_FAILED"
  | "FORBIDDEN"
  | "INTERNAL_ERROR";

export class AuthError extends Error {
  readonly status: number;
  readonly code: AuthErrorCode;

  constructor(message: string, status = 401, code: AuthErrorCode = "UNAUTHORIZED") {
    super(message);
    this.name = "AuthError";
    this.status = status;
    this.code = code;
  }
}
