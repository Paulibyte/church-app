import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session";

const PROTECTED = ["/home", "/me", "/admin", "/word", "/bible", "/give", "/more", "/pending", "/live", "/pastor", "/kids", "/receipt", "/prayer", "/testimonies", "/events", "/checkin", "/groups", "/guide", "/announcements"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  if (PROTECTED.some((p) => pathname === p || pathname.startsWith(p + "/")) && !session) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  // Note: /login and /register check the session against the database themselves (see (auth)/layout),
  // so a cancelled session (password reset, suspension) can still reach the login page.
  // Let server layouts know the current path.
  const h = new Headers(req.headers); h.set("x-pathname", pathname);
  return NextResponse.next({ request: { headers: h } });
}

export const config = { matcher: ["/((?!_next|files|api|sw.js|manifest.webmanifest|app-icon).*)"] };
