import Link from "next/link";
import { and, desc, eq, gte, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePerm } from "@/lib/auth";
import { fmtDateTime, fmtMonth, fmtShort, lagosToday, naira } from "@/lib/format";
import { confirmPayment, rejectPayment } from "./actions";

export const metadata = { title: "Payments" };
const TABS = ["PENDING", "CONFIRMED", "REJECTED"] as const;

export default async function Payments({ searchParams }: { searchParams: { tab?: string } }) {
  await requirePerm("confirmPayments");
  const tab = TABS.includes(searchParams.tab as never) ? (searchParams.tab as (typeof TABS)[number]) : "PENDING";
  const p = schema.payments;
  const rows = await db.select({ pay: p, member: schema.users.fullName, phone: schema.users.phone, cat: schema.givingCategories.name, proj: schema.projects.title })
    .from(p).innerJoin(schema.users, eq(p.userId, schema.users.id))
    .leftJoin(schema.givingCategories, eq(p.categoryId, schema.givingCategories.id))
    .leftJoin(schema.projects, eq(p.projectId, schema.projects.id))
    .where(eq(p.status, tab)).orderBy(tab === "PENDING" ? p.createdAt : desc(p.confirmedAt)).limit(200);
  const monthStart = new Date(lagosToday().slice(0, 7) + "-01T00:00:00+01:00");
  const totals = await db.select({ name: sql<string>`coalesce(${schema.projects.title}, ${schema.givingCategories.name})`, total: sql<string>`sum(${p.amount})`, n: sql<number>`count(*)::int` })
    .from(p).leftJoin(schema.givingCategories, eq(p.categoryId, schema.givingCategories.id)).leftJoin(schema.projects, eq(p.projectId, schema.projects.id))
    .where(and(eq(p.status, "CONFIRMED"), gte(p.confirmedAt, monthStart))).groupBy(sql`1`).orderBy(sql`2 desc`);
  const grand = totals.reduce((a, t) => a + Number(t.total), 0);
  return (
    <div className="stack">
      <div className="row between"><h1 style={{ margin: 0 }}>Tithes & giving</h1><a className="btn ghost" href="/admin/payments/export">Download CSV</a></div>
      <div className="card"><h3>Confirmed this month: {naira(grand)}</h3>
        <div className="row small">{totals.map((t) => <span key={t.name} className="pill">{t.name}: {naira(t.total)} ({t.n})</span>)}</div></div>
      <div className="tabs">{TABS.map((t) => <Link key={t} href={`/admin/payments?tab=${t}`} className={t === tab ? "on" : ""}>{t.toLowerCase()}</Link>)}</div>
      {tab === "PENDING" && <p className="muted small">Check each slip against the church bank statement before confirming. You can correct the amount to what actually arrived.</p>}
      <div className="list">{rows.map(({ pay, member, phone, cat, proj }) => (
        <div key={pay.id} className="card">
          <div className="row between">
            <div><strong>{member}</strong> <span className="muted small">{phone}</span><br />
              <span>{proj ? `Project: ${proj}` : cat}{pay.forMonth ? ` · ${fmtMonth(pay.forMonth)}` : ""}</span><br />
              <span className="muted small">Sender: {pay.senderName ?? "—"} · Transferred {pay.transferDate ? fmtShort(pay.transferDate) : "—"} · Submitted {fmtDateTime(pay.createdAt)}</span>
              {pay.note && <div className="small">“{pay.note}”</div>}
              {pay.rejectReason && <div className="small" style={{ color: "var(--bad)" }}>Rejected: {pay.rejectReason}</div>}
              {pay.receiptNo && <div className="small">Receipt {pay.receiptNo} · <Link href={`/give/receipt/${pay.id}`}>view</Link></div>}
            </div>
            <div style={{ textAlign: "right" }}><div style={{ fontSize: "1.3rem", fontWeight: 800 }}>{naira(pay.amount)}</div>
              {pay.slipUrl && <a href={`/slip/${pay.id}`} target="_blank" className="btn ghost sm">View slip</a>}</div>
          </div>
          {pay.status === "PENDING" && <div className="row" style={{ marginTop: ".75rem" }}>
            <form action={confirmPayment} className="row" style={{ gap: ".4rem" }}><input type="hidden" name="id" value={pay.id} />
              <input name="amount" defaultValue={Number(pay.amount)} style={{ width: 130 }} aria-label="Amount received" />
              <button className="btn sm">Confirm</button></form>
            <form action={rejectPayment} className="row grow" style={{ gap: ".4rem" }}><input type="hidden" name="id" value={pay.id} />
              <input name="reason" placeholder="Reason (if rejecting)" style={{ flex: 1, minWidth: 160 }} />
              <button className="btn danger sm">Reject</button></form>
          </div>}
        </div>))}
        {!rows.length && <p className="muted center">Nothing here.</p>}
      </div>
    </div>
  );
}
