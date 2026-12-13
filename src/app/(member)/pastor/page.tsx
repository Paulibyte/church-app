import Link from "next/link";
import { and, desc, eq, isNull, ne, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { fmtDateTime } from "@/lib/format";
import { TOPICS } from "@/lib/chat-data";
import { startThread } from "@/lib/chat";
import ActionForm from "@/components/ActionForm";
import SubmitButton from "@/components/SubmitButton";

export const metadata = { title: "Talk to Pastor" };
export default async function Pastor() {
  const [u, s] = await Promise.all([requireUser(), getSettings()]);
  const t = schema.chatThreads, m = schema.chatMessages;
  const threads = await db.select({ t, unread: sql<number>`(select count(*)::int from ${m} where ${m.threadId} = ${t.id} and ${m.senderId} <> ${u.id} and ${m.readAt} is null)` })
    .from(t).where(eq(t.memberId, u.id)).orderBy(desc(t.lastMessageAt));
  return (
    <div className="stack">
      <section className="hero"><h1 className="serif">Talk to {s.seniorPastor ?? "the Pastor"}</h1>
        <p className="muted" style={{ margin: 0 }}>Your messages are private between you and the pastoral team.</p></section>
      {threads.length > 0 && <div className="list">{threads.map(({ t: th, unread }) => (
        <Link key={th.id} href={`/pastor/${th.id}`} className="list-item">
          <span className="meta"><strong>{th.subject}{unread > 0 && <span className="badge-count">{unread}</span>}</strong>
            <span className="muted small">{th.topic} · {fmtDateTime(th.lastMessageAt)}</span></span>
          <span className={`pill ${th.status === "OPEN" ? "" : "ok"}`}>{th.status === "OPEN" ? "open" : "closed"}</span>
        </Link>))}</div>}
      <ActionForm action={startThread} className="card">
        <h2>Start a new conversation</h2>
        <div className="grid2">
          <div className="field"><label>Topic</label><select name="topic">{TOPICS.map((x) => <option key={x}>{x}</option>)}</select></div>
          <div className="field"><label>Subject</label><input name="subject" maxLength={120} required /></div>
        </div>
        <div className="field"><label>Message</label><textarea name="body" rows={5} required /></div>
        <SubmitButton className="btn">Send to Pastor</SubmitButton>
      </ActionForm>
    </div>
  );
}
