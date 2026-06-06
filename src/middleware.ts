import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const config = {
  matcher: "/admin/:path*",
};




export function middleware(req: NextRequest) {
  const url = req.nextUrl;

  // Explicitly exclude /admin/login to avoid redirect loop
  if (url.pathname === "/admin/login") {
    return NextResponse.next();
  }

  const cookie = req.cookies.get("admin_session");
  const sessionVal = cookie?.value;

  const hasSession = sessionVal === "true" || sessionVal === "1" || sessionVal === "token" || sessionVal === "yes";

  if (!hasSession) {
    const loginUrl = new URL("/admin/login", req.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

