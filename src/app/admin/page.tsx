import Link from "next/link";
import { and, count, eq, desc, isNull } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePerm } from "@/lib/auth";

export default async function AdminHome() {
  await requirePerm("adminArea");
  const c = async (where?: ReturnType<typeof eq>) =>
    (await db.select({ n: count() }).from(schema.users).where(where))[0]!.n;
  const [total, active, pending] = await Promise.all([
    c(), c(eq(schema.users.status, "ACTIVE")), c(eq(schema.users.status, "PENDING")),
  ]);
  const [[{ pay }], [{ chats }]] = await Promise.all([
    db.select({ pay: count() }).from(schema.payments).where(eq(schema.payments.status, "PENDING")),
    db.select({ chats: count() }).from(schema.chatMessages).innerJoin(schema.chatThreads, eq(schema.chatMessages.threadId, schema.chatThreads.id))
      .where(and(eq(schema.chatMessages.senderId, schema.chatThreads.memberId), isNull(schema.chatMessages.readAt))),
  ]);
  const recent = await db.select().from(schema.users).orderBy(desc(schema.users.createdAt)).limit(5);
  return (
    <div className="stack">
      <h1>Dashboard</h1>
      <div className="stats">
        <div className="card stat"><div className="muted small">Registered</div><div className="n">{total}</div></div>
        <div className="card stat"><div className="muted small">Active members</div><div className="n">{active}</div></div>
        <div className="card stat"><div className="muted small">Awaiting approval</div><div className="n" style={{ color: pending ? "var(--warn)" : undefined }}>{pending}</div>
          {pending > 0 && <Link className="small" href="/admin/members?status=PENDING">Review →</Link>}</div>
        <div className="card stat"><div className="muted small">Payments to confirm</div><div className="n" style={{ color: pay ? "var(--warn)" : undefined }}>{pay}</div>
          {pay > 0 && <Link className="small" href="/admin/payments">Confirm →</Link>}</div>
        <div className="card stat"><div className="muted small">Unread messages to pastor</div><div className="n" style={{ color: chats ? "var(--warn)" : undefined }}>{chats}</div>
          {chats > 0 && <Link className="small" href="/admin/chats">Open inbox →</Link>}</div>
      </div>
      <div className="card">
        <h2>Newest sign-ups</h2>
        <div className="table-wrap"><table><tbody>
          {recent.map((m) => <tr key={m.id}><td>{m.fullName}</td><td className="muted">{m.phone}</td>
            <td><span className={`pill ${m.status === "ACTIVE" ? "ok" : m.status === "PENDING" ? "warn" : "bad"}`}>{m.status}</span></td></tr>)}
        </tbody></table></div>
      </div>
    </div>
  );
}
