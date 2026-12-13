import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePerm } from "@/lib/auth";
import { markRead } from "@/lib/chat-data";
import { setThreadStatus } from "@/lib/chat";
import ChatThread from "@/components/ChatThread";

export default async function AdminThread({ params }: { params: { id: string } }) {
  const u = await requirePerm("pastoralChat");
  const [r] = await db.select({ t: schema.chatThreads, member: schema.users }).from(schema.chatThreads)
    .innerJoin(schema.users, eq(schema.chatThreads.memberId, schema.users.id)).where(eq(schema.chatThreads.id, params.id));
  if (!r) notFound();
  await markRead(r.t.id, u.id, r.t.memberId); // pastors reading marks only the member's messages as seen
  return (
    <div className="stack" style={{ maxWidth: 760 }}>
      <Link href="/admin/chats" className="small">← Inbox</Link>
      <div className="row between">
        <div><h1 style={{ marginBottom: 0 }}>{r.t.subject}</h1>
          <span className="muted small">{r.member.fullName} · <a href={`tel:${r.member.phone}`}>{r.member.phone}</a> · {r.t.topic}</span></div>
        <form action={setThreadStatus}><input type="hidden" name="threadId" value={r.t.id} />
          <button name="status" value={r.t.status === "OPEN" ? "CLOSED" : "OPEN"} className="btn ghost sm">{r.t.status === "OPEN" ? "Mark resolved" : "Reopen"}</button></form>
      </div>
      <ChatThread threadId={r.t.id} viewerId={u.id} memberId={r.t.memberId} closed={r.t.status === "CLOSED"} pastorLabel="Pastoral team" />
    </div>
  );
}
