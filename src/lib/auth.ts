import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { SESSION_COOKIE, signSession, verifySession } from "./session";
import { can, type Perm } from "./roles";

export const hashPassword = (pw: string) => bcrypt.hash(pw, 10);
export const checkPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);

export async function startSession(user: schema.User) {
  const token = await signSession({ uid: user.id, role: user.role, v: user.tokenVersion });
  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: "lax", path: "/",
    secure: process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "1",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function endSession() { cookies().delete(SESSION_COOKIE); }

/** Current user from DB (re-checked so role changes and suspensions apply immediately). */
export async function currentUser() {
  const p = await verifySession(cookies().get(SESSION_COOKIE)?.value);
  if (!p) return null;
  const [u] = await db.select().from(schema.users).where(eq(schema.users.id, p.uid)).limit(1);
  if (!u || u.tokenVersion !== p.v) return null;
  return u;
}

export async function requireUser() {
  const u = await currentUser();
  if (!u) redirect("/login");
  if (u.status === "PENDING") redirect("/pending");
  if (u.status === "SUSPENDED") redirect("/login?e=suspended");
  return u;
}

export async function requirePerm(perm: Perm) {
  const u = await requireUser();
  if (!can(u.role, perm)) redirect("/home?e=forbidden");
  return u;
}

export async function audit(actorId: string | null, action: string, target?: string, meta?: unknown) {
  await db.insert(schema.auditLogs).values({ actorId, action, target, meta: meta as object });
}
