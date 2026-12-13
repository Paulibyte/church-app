import "server-only";
import { and, eq, ne, isNull } from "drizzle-orm";
import { db, schema } from "@/db";

export const TOPICS = ["General", "Counselling", "Prayer request", "Marriage & family", "Deliverance", "Career & finance", "Salvation / New convert", "Visitation / Hospital"];

/** Marks the other side's messages as read for this viewer (server-side only). */
export async function markRead(threadId: string, viewerId: string, onlyFrom?: string) {
  await db.update(schema.chatMessages).set({ readAt: new Date() })
    .where(and(eq(schema.chatMessages.threadId, threadId), ne(schema.chatMessages.senderId, viewerId), onlyFrom ? eq(schema.chatMessages.senderId, onlyFrom) : undefined, isNull(schema.chatMessages.readAt)));
}
