import Link from "next/link";
import { desc, eq, ne } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePerm } from "@/lib/auth";
import { fmtDateTime, paras } from "@/lib/format";
import { setPrayerStatus, setTestimonyStatus } from "./actions";

export const metadata = { title: "Prayer & testimonies" };
export default async function PrayerAdmin({ searchParams }: { searchParams: { tab?: string } }) {
  await requirePerm("moderate");
  const tab = searchParams.tab === "testimonies" ? "testimonies" : "prayer";
  const P = schema.prayerRequests, T = schema.testimonies;
  const prayers = tab === "prayer" ? await db.select({ p: P, name: schema.users.fullName, phone: schema.users.phone }).from(P)
    .innerJoin(schema.users, eq(P.userId, schema.users.id)).where(ne(P.status, "ARCHIVED")).orderBy(desc(P.createdAt)).limit(150) : [];
  const tests = tab === "testimonies" ? await db.select({ t: T, name: schema.users.fullName }).from(T)
    .innerJoin(schema.users, eq(T.userId, schema.users.id)).orderBy(T.status, desc(T.createdAt)).limit(100) : [];
  return (
    <div className="stack">
      <h1>Prayer & testimonies</h1>
      <div className="tabs"><Link href="/admin/prayer" className={tab === "prayer" ? "on" : ""}>Prayer requests</Link>
        <Link href="/admin/prayer?tab=testimonies" className={tab === "testimonies" ? "on" : ""}>Testimonies</Link></div>
      {tab === "prayer" && <div className="list">{prayers.map(({ p, name, phone }) => (
        <div key={p.id} className="card">
          <div className="row between"><strong>{name} <span className="muted small">{phone}</span></strong>
            <span className="row small"><span className="pill">{p.isPublic ? (p.anonymous ? "Wall · anonymous" : "Wall") : "Private"}</span>
              {p.status === "ANSWERED" && <span className="pill ok">Answered</span>}{p.isPublic && <span>🙏 {p.prayedCount}</span>}</span></div>
          <p style={{ whiteSpace: "pre-wrap", margin: ".5rem 0" }}>{p.body}</p>
          <div className="row"><span className="muted small grow">{fmtDateTime(p.createdAt)}</span>
            <form action={setPrayerStatus}><input type="hidden" name="id" value={p.id} />
              {p.status !== "ANSWERED" && <button name="status" value="ANSWERED" className="btn ghost sm">Mark answered</button>}
              <button name="status" value="ARCHIVED" className="btn ghost sm" style={{ marginLeft: 6 }}>{p.isPublic ? "Remove from wall" : "Archive"}</button></form></div>
        </div>))}{!prayers.length && <p className="muted center">No prayer requests.</p>}</div>}
      {tab === "testimonies" && <div className="list">{tests.map(({ t, name }) => (
        <div key={t.id} className="card">
          <div className="row between"><strong>{t.title}</strong><span className={`pill ${t.status === "APPROVED" ? "ok" : t.status === "PENDING" ? "warn" : "bad"}`}>{t.status.toLowerCase()}</span></div>
          <p className="muted small">{name} · {fmtDateTime(t.createdAt)}</p>{paras(t.body).map((x, i) => <p key={i}>{x}</p>)}
          <form action={setTestimonyStatus} className="row"><input type="hidden" name="id" value={t.id} />
            {t.status !== "APPROVED" && <button name="status" value="APPROVED" className="btn sm">Approve & publish</button>}
            {t.status !== "REJECTED" && <button name="status" value="REJECTED" className="btn ghost sm">{t.status === "APPROVED" ? "Unpublish" : "Reject"}</button>}</form>
        </div>))}{!tests.length && <p className="muted center">No testimonies yet.</p>}</div>}
    </div>
  );
}
