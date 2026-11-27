import { cookies } from "next/headers";
import { SignJWT } from "jose/jwt/sign";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";
import { prisma, isDatabaseConfigured } from "@/lib/db";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE,
  type AdminSession,
  type AdminSessionPayload,
  type LoginCredentials,
  type AuthGuardOptions,
  type ChangePasswordInput,
  AuthError,
  type AuthErrorCode,
} from "./auth/types";
import { getJwtSecretKey, verifyAdminToken, gateAdminRequest } from "./auth/edge";

// Re-export core types and edge helpers
export * from "./auth/types";
export { verifyAdminToken, gateAdminRequest };

/**
 * Cryptographically hash a plaintext password with bcrypt (12 salt rounds)
 */
export async function hashPassword(plaintext: string): Promise<string> {
  return bcrypt.hash(plaintext, 12);
}

/**
 * Compare plaintext password against stored bcrypt hash
 */
export async function verifyPassword(plaintext: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plaintext, hash);
}

/**
 * Sign an admin session JWT using WebCrypto
 */
export async function signAdminToken(payload: AdminSessionPayload): Promise<string> {
  const key = getJwtSecretKey();
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(key);
}

/**
 * Internal Identity Store Adapter
 * Resolves identity from Postgres Prisma (with 2500ms timeout circuit-breaker)
 * or falls back to raw .env.local parsing (avoiding dotenv $ mangling).
 */
interface StoredAdminRecord {
  id: number;
  email: string;
  passwordHash: string;
  role: "owner" | "staff";
  mustChangePassword: boolean;
  active: boolean;
}

async function findAdminRecordByEmail(cleanEmail: string): Promise<StoredAdminRecord | null> {
  if (isDatabaseConfigured()) {
    try {
      const queryPromise = prisma.adminUser.findUnique({
        where: { email: cleanEmail },
      });
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Database connection timeout")), 2500)
      );
      const user = (await Promise.race([queryPromise, timeoutPromise])) as any;
      if (user) {
        return {
          id: user.id,
          email: user.email,
          passwordHash: user.passwordHash,
          role: user.role,
          mustChangePassword: user.mustChangePassword,
          active: user.active,
        };
      }
    } catch (dbErr) {
      console.warn("Database query error in admin lookup (falling back to env):", dbErr);
    }
  }

  // Fallback to environment credentials
  let fallbackEmail = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
  let fallbackHash = process.env.INITIAL_ADMIN_HASH;

  // Safely read unexpanded hash from .env.local to avoid dotenv-expand mangling '$'
  if (!fallbackHash || fallbackHash.length < 50) {
    try {
      const envPath = path.join(process.cwd(), ".env.local");
      if (fs.existsSync(envPath)) {
        const content = fs.readFileSync(envPath, "utf-8");
        for (const line of content.split("\n")) {
          if (line.startsWith("INITIAL_ADMIN_EMAIL=")) {
            fallbackEmail = line.replace("INITIAL_ADMIN_EMAIL=", "").replace(/["']/g, "").trim().toLowerCase();
          } else if (line.startsWith("INITIAL_ADMIN_HASH=")) {
            fallbackHash = line.replace("INITIAL_ADMIN_HASH=", "").replace(/["']/g, "").trim();
          }
        }
      }
    } catch (_) {}
  }

  if (fallbackEmail && fallbackHash && fallbackEmail === cleanEmail) {
    return {
      id: 1,
      email: fallbackEmail,
      passwordHash: fallbackHash,
      role: "owner",
      mustChangePassword: process.env.INITIAL_ADMIN_MUST_CHANGE_PASSWORD === "true",
      active: true,
    };
  }

  return null;
}

/**
 * Transport Cookie Adapter
 */
async function setTransportSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

async function clearTransportSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

/**
 * Non-throwing session probe. Returns AdminSession if present and valid; null otherwise.
 */
async function getSession(): Promise<AdminSession | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;
    return await verifyAdminToken(token);
  } catch {
    return null;
  }
}

/**
 * Primary Guard: Asserts authenticated session and security invariants.
 * Throws AuthError(401/403) on failure.
 */
async function guard(options?: AuthGuardOptions): Promise<AdminSession> {
  const session = await getSession();
  if (!session) {
    throw new AuthError("Unauthorized: Admin session required", 401, "UNAUTHORIZED");
  }

  if (session.mustChangePassword && !options?.allowPendingPassword) {
    throw new AuthError(
      "Password change required before accessing administration features",
      403,
      "PASSWORD_CHANGE_REQUIRED"
    );
  }

  if (options?.minRole === "owner" && session.role !== "owner") {
    throw new AuthError("Forbidden: Nursery owner permissions required", 403, "FORBIDDEN");
  }

  return session;
}

/**
 * Authenticate credentials, issue cryptographic token, and set transport cookie.
 */
async function login(credentials: LoginCredentials): Promise<AdminSession> {
  const { email, password } = credentials;

  if (!email || !password || typeof email !== "string" || typeof password !== "string") {
    throw new AuthError("Email and password are required", 400, "VALIDATION_FAILED");
  }

  const cleanEmail = email.trim().toLowerCase();
  const record = await findAdminRecordByEmail(cleanEmail);

  if (!record) {
    throw new AuthError("Invalid credentials", 401, "INVALID_CREDENTIALS");
  }

  if (!record.active) {
    throw new AuthError("Account is disabled. Contact system administrator.", 403, "ACCOUNT_DISABLED");
  }

  const isMatch = await verifyPassword(password, record.passwordHash);
  if (!isMatch) {
    throw new AuthError("Invalid credentials", 401, "INVALID_CREDENTIALS");
  }

  const session: AdminSession = {
    userId: record.id,
    email: record.email,
    role: record.role,
    mustChangePassword: record.mustChangePassword,
  };

  const token = await signAdminToken(session);
  await setTransportSessionCookie(token);

  if (isDatabaseConfigured()) {
    try {
      await prisma.adminUser.update({
        where: { id: record.id },
        data: { lastLoginAt: new Date() },
      });
    } catch (_) {}
  }

  return session;
}

/**
 * Invalidate session and set deletion tombstone on transport cookie.
 */
async function logout(): Promise<void> {
  await clearTransportSessionCookie();
}

/**
 * Change administrator password, persist hash, and refresh session token.
 */
async function changePassword(input: ChangePasswordInput): Promise<{ success: boolean; session: AdminSession }> {
  const currentSession = await guard({ allowPendingPassword: true });
  const { newPassword, confirmPassword } = input;

  if (!newPassword || typeof newPassword !== "string") {
    throw new AuthError("New password is required", 400, "VALIDATION_FAILED");
  }

  if (newPassword.length < 8) {
    throw new AuthError("Password must be at least 8 characters long for security", 400, "VALIDATION_FAILED");
  }

  if (newPassword !== confirmPassword) {
    throw new AuthError("Passwords do not match", 400, "VALIDATION_FAILED");
  }

  const newHash = await hashPassword(newPassword);

  if (isDatabaseConfigured()) {
    try {
      await prisma.adminUser.update({
        where: { id: currentSession.userId },
        data: {
          passwordHash: newHash,
          mustChangePassword: false,
          passwordChangedAt: new Date(),
        },
      });
    } catch (err) {
      console.error("Database password update failed:", err);
      throw new AuthError("Failed to update password in database", 500, "INTERNAL_ERROR");
    }
  } else {
    try {
      const envLocalPath = path.join(process.cwd(), ".env.local");
      let content = "";
      if (fs.existsSync(envLocalPath)) {
        content = fs.readFileSync(envLocalPath, "utf-8");
      }
      const lines = content.split("\n").filter((l) => !l.startsWith("INITIAL_ADMIN_HASH="));
      lines.push(`INITIAL_ADMIN_HASH="${newHash}"`);
      fs.writeFileSync(envLocalPath, lines.join("\n").trim() + "\n", "utf-8");
    } catch (fileErr) {
      console.error("Local env password update failed:", fileErr);
      throw new AuthError("Failed to persist updated password", 500, "INTERNAL_ERROR");
    }
  }

  const updatedSession: AdminSession = {
    ...currentSession,
    mustChangePassword: false,
  };

  const updatedToken = await signAdminToken(updatedSession);
  await setTransportSessionCookie(updatedToken);

  return { success: true, session: updatedSession };
}

/**
 * The deep AdminAuth Module
 */
export interface AdminAuthModule {
  (options?: AuthGuardOptions): Promise<AdminSession>;
  session(): Promise<AdminSession | null>;
  login(credentials: LoginCredentials): Promise<AdminSession>;
  logout(): Promise<void>;
  changePassword(input: ChangePasswordInput): Promise<{ success: boolean; session: AdminSession }>;
  gate: typeof gateAdminRequest;
}

export const auth: AdminAuthModule = Object.assign(guard, {
  session: getSession,
  login,
  logout,
  changePassword,
  gate: gateAdminRequest,
});

// Legacy backward-compatibility aliases
export const getAdminSession = getSession;
export const requireAdminAuth = (options?: { allowMustChangePassword?: boolean }) =>
  guard({ allowPendingPassword: options?.allowMustChangePassword });
