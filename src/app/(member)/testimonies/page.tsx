import Link from "next/link";
import { and, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { fmtShort, paras } from "@/lib/format";
import ActionForm from "@/components/ActionForm";
import SubmitButton from "@/components/SubmitButton";
import { submitTestimony } from "../prayer/actions";

export const metadata = { title: "Testimonies" };
export default async function Testimonies() {
  const u = await requireUser();
  const T = schema.testimonies;
  const list = await db.select({ t: T, name: schema.users.fullName }).from(T).innerJoin(schema.users, eq(T.userId, schema.users.id))
    .where(eq(T.status, "APPROVED")).orderBy(desc(T.createdAt)).limit(50);
  const pending = await db.select().from(T).where(and(eq(T.userId, u.id), eq(T.status, "PENDING")));
  return (
    <div className="stack">
      <div className="tabs"><Link href="/prayer">Prayer wall</Link><Link href="/testimonies" className="on">Testimonies</Link></div>
      <section className="hero"><h1 className="serif">Testimonies</h1><p className="muted" style={{ margin: 0 }}>"They overcame him by the blood of the Lamb, and by the word of their testimony." — Revelation 12:11</p></section>
      {list.map(({ t, name }) => (
        <article key={t.id} className="card"><h2 style={{ marginBottom: ".2rem" }}>{t.title}</h2>
          <p className="muted small">{name} · {fmtShort(t.createdAt)}</p>{paras(t.body).map((p, i) => <p key={i}>{p}</p>)}</article>))}
      {!list.length && <p className="muted center">Testimonies will appear here. Be the first to share what God has done!</p>}
      <ActionForm action={submitTestimony} className="card">
        <h2>Share your testimony</h2>
        {pending.length > 0 && <div className="alert info">You have {pending.length} testimony awaiting approval.</div>}
        <div className="field"><label>Title</label><input name="title" maxLength={120} placeholder="e.g. God healed my mother" required /></div>
        <div className="field"><label>Your testimony</label><textarea name="body" rows={6} required /></div>
        <SubmitButton className="btn">Send testimony</SubmitButton>
      </ActionForm>
    </div>
  );
}
