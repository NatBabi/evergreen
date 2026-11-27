import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose/jwt/verify";
import { SESSION_COOKIE_NAME, type AdminSession } from "./types";

export function getJwtSecretKey(): Uint8Array {
  const secret = process.env.ADMIN_JWT_SECRET || "evergreen_ethiopia_secure_jwt_secret_key_2026_at_least_32_chars_long";
  return new TextEncoder().encode(secret);
}

/**
 * Verify and decode an admin session JWT using pure WebCrypto (Edge runtime safe).
 */
export async function verifyAdminToken(token: string): Promise<AdminSession | null> {
  try {
    const key = getJwtSecretKey();
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
    });

    if (!payload.userId || !payload.email || !payload.role) {
      return null;
    }

    return {
      userId: Number(payload.userId),
      email: String(payload.email),
      role: payload.role as "owner" | "staff",
      mustChangePassword: Boolean(payload.mustChangePassword),
    };
  } catch {
    return null;
  }
}

/**
 * Edge Request Gater for Next.js Middleware.
 * Inspects incoming requests, applies canonical origin rules, public exemptions,
 * route gating, password change quarantines, and cookie invalidation.
 *
 * @returns NextResponse (redirect or rejection) if gated, or null if request is allowed.
 */
export async function gateAdminRequest(request: NextRequest): Promise<NextResponse | null> {
  const { pathname, search } = request.nextUrl;
  const hostname = request.headers.get("host") || "";

  // 1. Redirect alternate hostnames to the canonical origin in production
  const CANONICAL_HOST = "evergreen-ethiopia.vercel.app";
  const isPreview = process.env.VERCEL_ENV === "preview";
  if (
    !isPreview &&
    hostname !== CANONICAL_HOST &&
    hostname !== "localhost" &&
    !hostname.startsWith("localhost:") &&
    !hostname.startsWith("127.0.0.1")
  ) {
    const canonicalUrl = new URL(`https://${CANONICAL_HOST}${pathname}${search}`);
    return NextResponse.redirect(canonicalUrl, 308);
  }

  // 2. Exclude public admin routes (login page & login API)
  if (pathname === "/admin/login" || pathname === "/api/admin/auth/login") {
    return null;
  }

  // 3. Protect /admin/* frontend pages
  if (pathname.startsWith("/admin")) {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;

    if (!token) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("redirect", pathname + search);
      return NextResponse.redirect(loginUrl);
    }

    const session = await verifyAdminToken(token);
    if (!session) {
      // Invalid/expired token -> clear cookie and redirect
      const loginUrl = new URL("/admin/login", request.url);
      const response = NextResponse.redirect(loginUrl);
      response.cookies.set({
        name: SESSION_COOKIE_NAME,
        value: "",
        maxAge: 0,
        path: "/",
        httpOnly: true,
      });
      return response;
    }

    // Enforce password change quarantine
    if (session.mustChangePassword && pathname !== "/admin/change-password") {
      return NextResponse.redirect(new URL("/admin/change-password", request.url));
    }

    return null; // Access granted
  }

  // 4. Protect /api/admin/* API routes
  if (pathname.startsWith("/api/admin")) {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized: Missing session token" }, { status: 401 });
    }

    const session = await verifyAdminToken(token);
    if (!session) {
      const response = NextResponse.json({ error: "Unauthorized: Invalid or expired token" }, { status: 401 });
      response.cookies.set({
        name: SESSION_COOKIE_NAME,
        value: "",
        maxAge: 0,
        path: "/",
        httpOnly: true,
      });
      return response;
    }

    // Allow change-password and logout endpoints during password-change quarantine
    if (
      session.mustChangePassword &&
      pathname !== "/api/admin/auth/change-password" &&
      pathname !== "/api/admin/auth/logout"
    ) {
      return NextResponse.json(
        { error: "Password change required", code: "PASSWORD_CHANGE_REQUIRED" },
        { status: 403 }
      );
    }

    return null; // Access granted
  }

  return null;
}
