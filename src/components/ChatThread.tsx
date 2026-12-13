import { asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { fmtDateTime } from "@/lib/format";
import ChatReply from "./ChatReply";
import AutoRefresh from "./AutoRefresh";

export default async function ChatThread({ threadId, viewerId, memberId, closed, pastorLabel }:
  { threadId: string; viewerId: string; memberId: string; closed: boolean; pastorLabel: string }) {
  const msgs = await db.select({ m: schema.chatMessages, name: schema.users.fullName }).from(schema.chatMessages)
    .innerJoin(schema.users, eq(schema.chatMessages.senderId, schema.users.id))
    .where(eq(schema.chatMessages.threadId, threadId)).orderBy(asc(schema.chatMessages.createdAt));
  return (
    <>
      <AutoRefresh seconds={12} />
      <div className="bubbles">
        {msgs.map(({ m, name }) => {
          const mine = m.senderId === viewerId;
          const who = m.senderId === memberId ? name : `${name} (${pastorLabel})`;
          return <div key={m.id} className={`bubble ${mine ? "me" : "them"}`}>
            {!mine && <div className="small" style={{ fontWeight: 700, color: "var(--primary)" }}>{who}</div>}
            {m.body}<div className="t">{fmtDateTime(m.createdAt)}{mine && m.readAt ? " · seen" : ""}</div></div>;
        })}
      </div>
      {closed ? <p className="muted center small">This conversation was closed. Sending a message will reopen it.</p> : null}
      <ChatReply threadId={threadId} />
    </>
  );
}
