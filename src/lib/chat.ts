"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { audit, requireUser } from "@/lib/auth";
import { can } from "@/lib/roles";
import type { ActionState } from "@/components/ActionForm";
import { TOPICS } from "./chat-data";


async function loadThread(id: string) {
  const u = await requireUser();
  const [t] = await db.select().from(schema.chatThreads).where(eq(schema.chatThreads.id, id));
  if (!t) return null;
  const pastoral = can(u.role, "pastoralChat");
  if (t.memberId !== u.id && !pastoral) return null;
  return { u, t, pastoral };
}

export async function startThread(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireUser();
  const topic = TOPICS.includes(String(fd.get("topic"))) ? String(fd.get("topic")) : "General";
  const subject = String(fd.get("subject") ?? "").trim().slice(0, 120);
  const body = String(fd.get("body") ?? "").trim().slice(0, 4000);
  if (!subject || !body) return { error: "Write a subject and your message" };
  const [t] = await db.insert(schema.chatThreads).values({ memberId: u.id, topic, subject }).returning();
  await db.insert(schema.chatMessages).values({ threadId: t!.id, senderId: u.id, body });
  await audit(u.id, "chat.start", t!.id);
  redirect(`/pastor/${t!.id}`);
}

export async function sendMessage(_: ActionState, fd: FormData): Promise<ActionState> {
  const r = await loadThread(String(fd.get("threadId")));
  if (!r) return { error: "Conversation not found" };
  const body = String(fd.get("body") ?? "").trim().slice(0, 4000);
  if (!body) return { error: "Type a message" };
  await db.insert(schema.chatMessages).values({ threadId: r.t.id, senderId: r.u.id, body });
  await db.update(schema.chatThreads).set({
    lastMessageAt: new Date(), status: "OPEN",
    ...(r.pastoral && r.t.memberId !== r.u.id && !r.t.pastorId ? { pastorId: r.u.id } : {}),
  }).where(eq(schema.chatThreads.id, r.t.id));
  revalidatePath(`/pastor/${r.t.id}`); revalidatePath(`/admin/chats/${r.t.id}`);
  return { ok: "" };
}

export async function setThreadStatus(fd: FormData) {
  const r = await loadThread(String(fd.get("threadId")));
  if (!r) return;
  const status = String(fd.get("status")) === "CLOSED" ? "CLOSED" : "OPEN";
  await db.update(schema.chatThreads).set({ status }).where(eq(schema.chatThreads.id, r.t.id));
  revalidatePath(`/admin/chats/${r.t.id}`); revalidatePath(`/pastor/${r.t.id}`); revalidatePath("/admin/chats");
}

