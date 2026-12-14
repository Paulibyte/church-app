import Link from "next/link";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { fmtShort } from "@/lib/format";
import ActionForm from "@/components/ActionForm";
import SubmitButton from "@/components/SubmitButton";
import { markAnswered, submitPrayer } from "./actions";
import PrayedButton from "./PrayedButton";

export const metadata = { title: "Prayer wall" };
export default async function Prayer() {
  const u = await requireUser();
  const P = schema.prayerRequests;
  const wall = await db.select({ p: P, name: schema.users.fullName }).from(P).innerJoin(schema.users, eq(P.userId, schema.users.id))
    .where(and(eq(P.isPublic, true), inArray(P.status, ["OPEN", "ANSWERED"]))).orderBy(desc(P.createdAt)).limit(60);
  const mine = await db.select().from(P).where(eq(P.userId, u.id)).orderBy(desc(P.createdAt)).limit(20);
  const prayed = new Set((await db.select({ id: schema.prayerPrayed.requestId }).from(schema.prayerPrayed).where(eq(schema.prayerPrayed.userId, u.id))).map((r) => r.id));
  return (
    <div className="stack">
      <div className="tabs"><Link href="/prayer" className="on">Prayer wall</Link><Link href="/testimonies">Testimonies</Link></div>
      <section className="hero"><h1 className="serif">Prayer wall</h1>
        <p className="muted" style={{ margin: 0 }}>"The effectual fervent prayer of a righteous man availeth much." — James 5:16</p></section>
      <ActionForm action={submitPrayer} className="card">
        <h2>Send a prayer request</h2>
        <div className="field"><textarea name="body" rows={4} maxLength={1500} placeholder="What would you like us to pray about?" required /></div>
        <label className="row" style={{ fontWeight: 400 }}><input type="checkbox" name="isPublic" /> Share on the prayer wall so members can pray with me</label>
        <label className="row" style={{ fontWeight: 400, margin: ".4rem 0 1rem" }}><input type="checkbox" name="anonymous" /> Hide my name on the wall (the pastors still see it)</label>
        <SubmitButton className="btn">Send request</SubmitButton>
      </ActionForm>
      {mine.length > 0 && <section><h2>My requests</h2><div className="list">{mine.map((r) => (
        <div key={r.id} className="list-item">
          <span className="meta"><span style={{ whiteSpace: "pre-wrap" }}>{r.body}</span>
            <span className="muted small">{fmtShort(r.createdAt)} · {r.isPublic ? `On the wall · ${r.prayedCount} prayed` : "Private to pastors"}</span></span>
          {r.status === "ANSWERED" ? <Link href="/testimonies" className="pill ok">Answered · share testimony</Link>
            : <form action={markAnswered}><input type="hidden" name="id" value={r.id} /><button className="btn ghost sm">Answered?</button></form>}
        </div>))}</div></section>}
      <section><h2>Pray for others</h2><div className="list">{wall.map(({ p, name }) => (
        <div key={p.id} className="card">
          <div className="row between"><strong>{p.anonymous ? "A church member" : name}</strong>
            {p.status === "ANSWERED" ? <span className="pill ok">Answered 🙌</span> : <span className="muted small">{fmtShort(p.createdAt)}</span>}</div>
          <p style={{ whiteSpace: "pre-wrap", margin: ".4rem 0 .6rem" }}>{p.body}</p>
          <PrayedButton id={p.id} count={p.prayedCount} done={prayed.has(p.id) || p.userId === u.id} />
        </div>))}
        {!wall.length && <p className="muted">No public prayer requests yet.</p>}</div></section>
    </div>
  );
}
