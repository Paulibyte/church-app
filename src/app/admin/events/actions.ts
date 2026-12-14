"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, sql } from "drizzle-orm";
import { randomInt } from "crypto";
import { db, schema } from "@/db";
import { audit, requirePerm } from "@/lib/auth";
import { saveUpload } from "@/lib/uploads";
import type { ActionState } from "@/components/ActionForm";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
// <input type="datetime-local"> gives Lagos local time without zone.
const lagos = (v: string) => (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v) ? new Date(v + ":00+01:00") : null);

export async function saveEvent(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requirePerm("attendance");
  const id = s(fd, "id"), title = s(fd, "title"), startsAt = lagos(s(fd, "startsAt")), endsAt = lagos(s(fd, "endsAt"));
  if (!title || !startsAt) return { error: "Title and start date/time are required" };
  if (endsAt && endsAt < startsAt) return { error: "End time is before the start time" };
  let imageUrl = s(fd, "currentImage") || null;
  try { imageUrl = (await saveUpload(fd.get("image") as File, "events", 4, ["image/png", "image/jpeg", "image/webp"])) ?? imageUrl; }
  catch (e) { return { error: (e as Error).message }; }
  const values = { title, startsAt, endsAt, imageUrl, type: s(fd, "type") || "PROGRAMME", venue: s(fd, "venue") || null,
    description: s(fd, "description") || null, rsvpEnabled: fd.get("rsvpEnabled") === "on" };
  if (id) await db.update(schema.events).set(values).where(eq(schema.events.id, id));
  else await db.insert(schema.events).values(values);
  await audit(u.id, id ? "event.update" : "event.create", title);
  revalidatePath("/events"); revalidatePath("/home");
  redirect("/admin/events?saved=1");
}

export async function deleteEvent(fd: FormData) {
  await requirePerm("attendance");
  await db.delete(schema.events).where(eq(schema.events.id, String(fd.get("id"))));
  redirect("/admin/events");
}

async function freeCode() {
  for (let i = 0; i < 20; i++) {
    const code = String(randomInt(100000, 999999));
    const [x] = await db.select({ id: schema.attendanceSessions.id }).from(schema.attendanceSessions).where(eq(schema.attendanceSessions.checkinCode, code));
    if (!x) return code;
  }
  throw new Error("Could not create a check-in code");
}

export async function createSession(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requirePerm("attendance");
  const title = s(fd, "title"), heldOn = s(fd, "heldOn");
  if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(heldOn)) return { error: "Enter a title and date" };
  const [row] = await db.insert(schema.attendanceSessions).values({ title, heldOn, eventId: s(fd, "eventId") || null, checkinCode: await freeCode() }).returning();
  await audit(u.id, "attendance.session", row!.id);
  redirect(`/admin/attendance/${row!.id}`);
}

export async function updateSession(fd: FormData) {
  await requirePerm("attendance");
  const id = String(fd.get("id"));
  const n = (k: string) => (fd.get(k) === null || fd.get(k) === "" ? undefined : Math.max(0, Number(fd.get(k)) || 0));
  await db.update(schema.attendanceSessions).set({
    ...(fd.get("open") !== null ? { open: fd.get("open") === "1" } : {}),
    ...(n("firstTimers") !== undefined ? { firstTimers: n("firstTimers") } : {}),
    ...(n("headcount") !== undefined ? { headcount: n("headcount") } : {}),
  }).where(eq(schema.attendanceSessions.id, id));
  revalidatePath(`/admin/attendance/${id}`);
}

export async function markPresent(fd: FormData) {
  await requirePerm("attendance");
  const sessionId = String(fd.get("sessionId")), userId = String(fd.get("userId"));
  if (fd.get("remove")) await db.delete(schema.attendance).where(and(eq(schema.attendance.sessionId, sessionId), eq(schema.attendance.userId, userId)));
  else await db.insert(schema.attendance).values({ sessionId, userId, method: "USHER" }).onConflictDoNothing();
  revalidatePath(`/admin/attendance/${sessionId}`);
}
void sql;
