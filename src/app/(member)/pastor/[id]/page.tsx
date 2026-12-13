import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { markRead } from "@/lib/chat-data";
import ChatThread from "@/components/ChatThread";

export default async function Thread({ params }: { params: { id: string } }) {
  const u = await requireUser();
  const [t] = await db.select().from(schema.chatThreads).where(and(eq(schema.chatThreads.id, params.id), eq(schema.chatThreads.memberId, u.id)));
  if (!t) notFound();
  await markRead(t.id, u.id);
  return (
    <div className="stack">
      <Link href="/pastor" className="small">← My conversations</Link>
      <div><h1 style={{ marginBottom: 0 }}>{t.subject}</h1><span className="pill">{t.topic}</span></div>
      <ChatThread threadId={t.id} viewerId={u.id} memberId={t.memberId} closed={t.status === "CLOSED"} pastorLabel="Pastor" />
    </div>
  );
}
