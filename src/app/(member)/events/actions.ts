"use server";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import type { ActionState } from "@/components/ActionForm";

export async function rsvp(fd: FormData) {
  const u = await requireUser();
  const eventId = String(fd.get("eventId"));
  if (fd.get("cancel")) {
    await db.delete(schema.eventRsvps).where(and(eq(schema.eventRsvps.eventId, eventId), eq(schema.eventRsvps.userId, u.id)));
  } else {
    const [e] = await db.select().from(schema.events).where(and(eq(schema.events.id, eventId), eq(schema.events.rsvpEnabled, true)));
    if (!e) return;
    const guests = Math.max(0, Math.min(20, Number(fd.get("guests")) || 0));
    await db.insert(schema.eventRsvps).values({ eventId, userId: u.id, guests })
      .onConflictDoUpdate({ target: [schema.eventRsvps.eventId, schema.eventRsvps.userId], set: { guests } });
  }
  revalidatePath(`/events/${eventId}`);
}

export async function checkIn(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireUser();
  const code = String(fd.get("code") ?? "").replace(/\D/g, "");
  const [s] = await db.select().from(schema.attendanceSessions).where(eq(schema.attendanceSessions.checkinCode, code));
  if (!s) return { error: "That code is not correct. Check the code on the screen and try again." };
  if (!s.open) return { error: "Check-in for this service has closed." };
  await db.insert(schema.attendance).values({ sessionId: s.id, userId: u.id }).onConflictDoNothing();
  return { ok: `✔ You're checked in for ${s.title}. Welcome to church!` };
}
