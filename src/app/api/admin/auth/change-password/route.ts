import { NextResponse } from "next/server";
import { auth, AuthError } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { newPassword, confirmPassword } = await request.json();
    const result = await auth.changePassword({ newPassword, confirmPassword });
    return NextResponse.json({
      success: true,
      message: "Password changed successfully",
      session: result.session,
    });
  } catch (err: any) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
    }
    console.error("Password change error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
