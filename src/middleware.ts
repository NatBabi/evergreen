import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { gateAdminRequest } from "@/lib/auth/edge";

export async function middleware(request: NextRequest) {
  const gateResponse = await gateAdminRequest(request);
  if (gateResponse) {
    return gateResponse;
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all paths except Next.js internals and static assets.
     * The canonical hostname check runs on public routes,
     * while admin auth protection covers /admin/* and /api/admin/*.
     */
    "/((?!_next/static|_next/image|favicon\\.ico|icon\\.png|logo-evergreen\\.png|apple-touch-icon\\.png|icon-192\\.png|icon-512\\.png|icon\\.svg|vercel\\.svg|file\\.svg|globe\\.svg|next\\.svg|window\\.svg|video/).*)",
  ],
};
