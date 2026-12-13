import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePerm } from "@/lib/auth";
import { fmtDateTime } from "@/lib/format";
import AutoRefresh from "@/components/AutoRefresh";

export const metadata = { title: "Pastor's inbox" };
export default async function Inbox({ searchParams }: { searchParams: { status?: string } }) {
  const u = await requirePerm("pastoralChat");
  const status = searchParams.status === "CLOSED" ? "CLOSED" : "OPEN";
  const t = schema.chatThreads, m = schema.chatMessages;
  const rows = await db.select({ t, member: schema.users.fullName, phone: schema.users.phone,
    unread: sql<number>`(select count(*)::int from ${m} where ${m.threadId} = ${t.id} and ${m.senderId} = ${t.memberId} and ${m.readAt} is null)`,
    last: sql<string>`(select ${m.body} from ${m} where ${m.threadId} = ${t.id} order by ${m.createdAt} desc limit 1)` })
    .from(t).innerJoin(schema.users, eq(t.memberId, schema.users.id)).where(eq(t.status, status)).orderBy(desc(t.lastMessageAt)).limit(200);
  return (
    <div className="stack">
      <AutoRefresh seconds={20} />
      <h1>Pastor's inbox</h1>
      <div className="tabs"><Link href="/admin/chats" className={status === "OPEN" ? "on" : ""}>Open</Link><Link href="/admin/chats?status=CLOSED" className={status === "CLOSED" ? "on" : ""}>Closed</Link></div>
      <div className="list">{rows.map(({ t: th, member, phone, unread, last }) => (
        <Link key={th.id} href={`/admin/chats/${th.id}`} className="list-item">
          <span className="meta"><strong>{member} · {th.subject}{unread > 0 && <span className="badge-count">{unread} new</span>}</strong>
            <span className="muted small">{th.topic} · {fmtDateTime(th.lastMessageAt)} · {phone}{th.pastorId === u.id ? " · yours" : ""}</span>
            <span className="small" style={{ display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{last}</span></span>
        </Link>))}
        {!rows.length && <p className="muted center">No {status.toLowerCase()} conversations.</p>}</div>
    </div>
  );
}
