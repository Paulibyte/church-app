"use server";
import { redirect } from "next/navigation";
import { eq, or, count } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { audit, checkPassword, endSession, hashPassword, startSession } from "@/lib/auth";
import { normalisePhone } from "@/lib/phone";
import { getSettings } from "@/lib/settings";

export type FormState = { error?: string } | undefined;

const RegisterSchema = z.object({
  fullName: z.string().trim().min(3, "Enter your full name"),
  phone: z.string().trim(),
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  gender: z.enum(["Male", "Female"]).optional(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirm: z.string(),
}).refine((d) => d.password === d.confirm, { message: "Passwords do not match", path: ["confirm"] });

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = RegisterSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0]!.message };
  const d = parsed.data;
  const phone = normalisePhone(d.phone);
  if (!phone) return { error: "Enter a valid Nigerian phone number, e.g. 08031234567" };
  const email = d.email ? d.email.toLowerCase() : null;

  const existing = await db.select({ id: schema.users.id }).from(schema.users)
    .where(email ? or(eq(schema.users.phone, phone), eq(schema.users.email, email)) : eq(schema.users.phone, phone));
  if (existing.length) return { error: "An account with this phone or email already exists. Please log in." };

  const s = await getSettings();
  const [{ n }] = await db.select({ n: count() }).from(schema.users);
  const first = n === 0; // very first account becomes Super Admin
  const [user] = await db.insert(schema.users).values({
    fullName: d.fullName, phone, email, gender: d.gender ?? null,
    passwordHash: await hashPassword(d.password),
    role: first ? "SUPER_ADMIN" : "MEMBER",
    status: first || !s.requireApproval ? "ACTIVE" : "PENDING",
  }).returning();
  await audit(user!.id, "user.register", user!.id);
  await startSession(user!);
  redirect(user!.status === "ACTIVE" ? "/home" : "/pending");
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const id = String(fd.get("identifier") ?? "").trim();
  const pw = String(fd.get("password") ?? "");
  const next = String(fd.get("next") ?? "");
  if (!id || !pw) return { error: "Enter your phone/email and password" };
  const phone = normalisePhone(id);
  const [u] = await db.select().from(schema.users).where(
    phone ? eq(schema.users.phone, phone) : eq(schema.users.email, id.toLowerCase())).limit(1);
  if (!u || !(await checkPassword(pw, u.passwordHash))) return { error: "Incorrect login details" };
  if (u.status === "SUSPENDED") return { error: "This account is suspended. Please contact the church office." };
  await startSession(u);
  redirect(u.status === "PENDING" ? "/pending" : next.startsWith("/") && !next.startsWith("//") ? next : "/home");
}

export async function logout() {
  endSession();
  redirect("/login");
}
