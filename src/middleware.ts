import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session";

const PROTECTED = ["/home", "/me", "/admin", "/word", "/bible", "/give", "/more", "/pending", "/live", "/pastor", "/kids", "/receipt", "/prayer", "/testimonies", "/events", "/checkin", "/groups"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  if (PROTECTED.some((p) => pathname === p || pathname.startsWith(p + "/")) && !session) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  if ((pathname === "/login" || pathname === "/register") && session) {
    return NextResponse.redirect(new URL("/home", req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next|files|api|sw.js|manifest.webmanifest|app-icon).*)"] };
