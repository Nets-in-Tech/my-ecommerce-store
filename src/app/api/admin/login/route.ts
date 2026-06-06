import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { password?: unknown };
    const password = typeof body?.password === "string" ? body.password : "";

    const expected = process.env.ADMIN_PASSWORD;
    if (!expected) {
      return NextResponse.json(
        { success: false, error: "ADMIN_PASSWORD not configured" },
        { status: 500 }
      );
    }

    if (password !== expected) {
      return NextResponse.json({ success: false }, { status: 401 });
    }

    const cookieStore = await cookies();

    // 1 day cookie (HTTP-only)
    const oneDayMs = 24 * 60 * 60 * 1000;
    const expires = new Date(Date.now() + oneDayMs);

    cookieStore.set("admin_session", "true", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires,
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false }, { status: 400 });
  }
}

