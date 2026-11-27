import { NextResponse } from "next/server";
import { auth, AuthError } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();
    const session = await auth.login({ email, password });

    return NextResponse.json({
      success: true,
      email: session.email,
      role: session.role,
      mustChangePassword: session.mustChangePassword,
    });
  } catch (err: any) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
    }
    console.error("Login route error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
