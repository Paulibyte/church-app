import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { can } from "@/lib/roles";
import { getSettings } from "@/lib/settings";
import { fmtDate, fmtMonth, naira } from "@/lib/format";
import Brand from "@/components/Brand";
import PrintButton from "@/components/PrintButton";

export const metadata = { title: "Receipt" };
export default async function Receipt({ params }: { params: { id: string } }) {
  const [u, s] = await Promise.all([requireUser(), getSettings()]);
  const p = schema.payments;
  const [r] = await db.select({ pay: p, cat: schema.givingCategories.name, proj: schema.projects.title, member: schema.users.fullName })
    .from(p).innerJoin(schema.users, eq(p.userId, schema.users.id))
    .leftJoin(schema.givingCategories, eq(p.categoryId, schema.givingCategories.id))
    .leftJoin(schema.projects, eq(p.projectId, schema.projects.id))
    .where(and(eq(p.id, params.id), eq(p.status, "CONFIRMED")));
  if (!r || (r.pay.userId !== u.id && !can(u.role, "confirmPayments"))) notFound();
  return (
    <div className="stack">
      <div className="card" style={{ borderTop: "6px solid var(--primary)" }}>
        <div className="row between"><span style={{ color: "var(--primary)" }}><Brand s={s} /></span><strong>RECEIPT</strong></div>
        <p className="muted small" style={{ marginTop: ".5rem" }}>{s.name}{s.address ? ` · ${s.address}` : ""}</p>
        <table><tbody>
          <tr><th>Receipt no.</th><td>{r.pay.receiptNo}</td></tr>
          <tr><th>Received from</th><td>{r.member}</td></tr>
          <tr><th>Purpose</th><td>{r.proj ? `Project: ${r.proj}` : r.cat}{r.pay.forMonth ? ` (${fmtMonth(r.pay.forMonth)})` : ""}</td></tr>
          <tr><th>Amount</th><td><strong style={{ fontSize: "1.2rem" }}>{naira(r.pay.amount)}</strong></td></tr>
          <tr><th>Confirmed on</th><td>{r.pay.confirmedAt ? fmtDate(r.pay.confirmedAt) : ""}</td></tr>
        </tbody></table>
        <p className="center serif" style={{ marginTop: "1rem" }}><em>"God loveth a cheerful giver." — 2 Corinthians 9:7</em></p>
      </div>
      <PrintButton />
    </div>
  );
}
