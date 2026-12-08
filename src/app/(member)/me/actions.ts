"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { checkPassword, hashPassword, requireUser, startSession } from "@/lib/auth";
import { saveUpload } from "@/lib/uploads";

export type State = { error?: string; ok?: string } | undefined;

export async function updateProfile(_: State, fd: FormData): Promise<State> {
  const u = await requireUser();
  const fullName = String(fd.get("fullName") ?? "").trim();
  if (fullName.length < 3) return { error: "Enter your full name" };
  let photoUrl = u.photoUrl;
  try {
    photoUrl = (await saveUpload(fd.get("photo") as File, "avatars", 3, ["image/png", "image/jpeg", "image/webp"])) ?? photoUrl;
  } catch (e) { return { error: (e as Error).message }; }
  const dob = String(fd.get("dateOfBirth") ?? "");
  await db.update(schema.users).set({
    fullName, photoUrl,
    gender: (fd.get("gender") as string) || null,
    maritalStatus: (fd.get("maritalStatus") as string) || null,
    address: (fd.get("address") as string)?.trim() || null,
    dateOfBirth: /^\d{4}-\d{2}-\d{2}$/.test(dob) ? dob : null,
  }).where(eq(schema.users.id, u.id));
  revalidatePath("/me");
  return { ok: "Profile saved" };
}

export async function changePassword(_: State, fd: FormData): Promise<State> {
  const u = await requireUser();
  const current = String(fd.get("current") ?? ""), next = String(fd.get("next") ?? "");
  if (!(await checkPassword(current, u.passwordHash))) return { error: "Current password is wrong" };
  if (next.length < 6) return { error: "New password must be at least 6 characters" };
  // Bumping tokenVersion logs out every other device.
  const [updated] = await db.update(schema.users)
    .set({ passwordHash: await hashPassword(next), tokenVersion: u.tokenVersion + 1 })
    .where(eq(schema.users.id, u.id)).returning();
  await startSession(updated!);
  return { ok: "Password changed. Other devices have been logged out." };
}
