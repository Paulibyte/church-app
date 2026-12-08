// Edge-safe session token helpers (used by middleware and server code).
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "church_session";
const key = () => new TextEncoder().encode(process.env.AUTH_SECRET || "insecure-dev-secret");

export type SessionPayload = { uid: string; role: string; v: number };

export async function signSession(p: SessionPayload) {
  return new SignJWT(p).setProtectedHeader({ alg: "HS256" })
    .setIssuedAt().setExpirationTime("30d").sign(key());
}

export async function verifySession(token?: string): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    return payload as unknown as SessionPayload;
  } catch { return null; }
}
