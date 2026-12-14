"use server";
import { revalidatePath } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import type { ActionState } from "@/components/ActionForm";

export async function submitPrayer(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireUser();
  const body = String(fd.get("body") ?? "").trim().slice(0, 1500);
  if (body.length < 5) return { error: "Write your prayer request" };
  await db.insert(schema.prayerRequests).values({ userId: u.id, body, isPublic: fd.get("isPublic") === "on", anonymous: fd.get("anonymous") === "on" });
  revalidatePath("/prayer");
  return { ok: "Your prayer request has been received. The pastoral team is praying with you." };
}

export async function prayedFor(requestId: string) {
  const u = await requireUser();
  const [r] = await db.select().from(schema.prayerRequests).where(and(eq(schema.prayerRequests.id, requestId), eq(schema.prayerRequests.isPublic, true)));
  if (!r) return;
  const ins = await db.insert(schema.prayerPrayed).values({ requestId, userId: u.id }).onConflictDoNothing().returning();
  if (ins.length) await db.update(schema.prayerRequests).set({ prayedCount: sql`${schema.prayerRequests.prayedCount} + 1` }).where(eq(schema.prayerRequests.id, requestId));
  revalidatePath("/prayer");
}

export async function markAnswered(fd: FormData) {
  const u = await requireUser();
  await db.update(schema.prayerRequests).set({ status: "ANSWERED" })
    .where(and(eq(schema.prayerRequests.id, String(fd.get("id"))), eq(schema.prayerRequests.userId, u.id)));
  revalidatePath("/prayer");
}

export async function submitTestimony(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireUser();
  const title = String(fd.get("title") ?? "").trim().slice(0, 120), body = String(fd.get("body") ?? "").trim().slice(0, 5000);
  if (!title || body.length < 20) return { error: "Give your testimony a title and tell us what God has done" };
  await db.insert(schema.testimonies).values({ userId: u.id, title, body });
  revalidatePath("/testimonies");
  return { ok: "Praise God! Your testimony has been sent and will appear once it is approved." };
}
