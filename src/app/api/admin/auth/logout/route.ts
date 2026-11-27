import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function POST(request: Request) {
  await auth.logout();
  const acceptHeader = request.headers.get("accept") || "";
  if (acceptHeader.includes("text/html")) {
    return NextResponse.redirect(new URL("/admin/login", request.url), 303);
  }
  return NextResponse.json({ success: true, message: "Logged out" });
}

export async function GET(request: Request) {
  await auth.logout();
  return NextResponse.redirect(new URL("/admin/login", request.url), 303);
}
