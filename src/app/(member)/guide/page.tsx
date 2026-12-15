import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { can } from "@/lib/roles";
import { GUIDE, type Topic } from "@/lib/guide";
import type { Perm } from "@/lib/roles";

export const metadata = { title: "User guide" };

export default async function Guide({ searchParams }: { searchParams: { q?: string } }) {
  const [u, s] = await Promise.all([requireUser(), getSettings()]);
  const q = (searchParams.q ?? "").trim().toLowerCase();
  const allowed = (perm?: Perm) => !perm || can(u.role, perm);
  const sections = GUIDE.filter((sec) => allowed(sec.perm)).map((sec) => ({
    ...sec,
    topics: sec.topics.filter((t) => allowed((t as Topic & { perm?: Perm }).perm))
      .filter((t) => !q || (t.title + " " + t.steps.join(" ") + " " + (t.tip ?? "")).toLowerCase().includes(q)),
  })).filter((sec) => sec.topics.length);
  const staff = GUIDE.some((sec) => sec.perm && allowed(sec.perm));
  return (
    <div className="stack">
      <section className="hero"><h1 className="serif">User guide</h1>
        <p className="muted" style={{ margin: 0 }}>How to use the {s.shortName} app. Tap a topic to open it.</p></section>
      <form className="row"><input name="q" defaultValue={q} placeholder="Search the guide, e.g. tithe, password, check in" style={{ flex: 1 }} />
        <button className="btn">Search</button>{q && <Link href="/guide" className="btn ghost">Clear</Link>}</form>
      {staff && !q && <div className="alert info">You also see guides for your church role ({sections.filter((x) => x.perm).map((x) => x.title.replace("For the ", "").replace("For ", "")).join(", ")}).</div>}
      {sections.map((sec) => (
        <section key={sec.title}>
          <h2>{sec.title}</h2>
          <div className="list">{sec.topics.map((t) => (
            <details key={t.id} id={t.id} className="card" open={!!q}>
              <summary style={{ cursor: "pointer", listStyle: "none", flexWrap: "nowrap" }} className="row between">
                <span className="row" style={{ flexWrap: "nowrap" }}><span style={{ fontSize: "1.3rem" }}>{t.icon}</span><strong>{t.title}</strong></span>
                <span className="muted">▾</span></summary>
              <ol style={{ paddingLeft: "1.25rem", margin: ".75rem 0 0" }}>{t.steps.map((st) => <li key={st} style={{ marginBottom: ".45rem" }}>{st}</li>)}</ol>
              {t.tip && <div className="alert info" style={{ margin: ".5rem 0 0" }}>💡 {t.tip}</div>}
              {t.link && <Link href={t.link[0]} className="btn ghost sm" style={{ marginTop: ".75rem" }}>{t.link[1]} →</Link>}
            </details>))}</div>
        </section>))}
      {!sections.length && <p className="muted center">Nothing found for “{q}”.</p>}
      <div className="card center"><p style={{ margin: 0 }}>Still need help?</p>
        <p className="muted small">{s.phone ? <>Call the church office on <a href={`tel:${s.phone}`}>{s.phone}</a>{s.email ? <> or email <a href={`mailto:${s.email}`}>{s.email}</a></> : null}.</> : "Ask at the church office after service."}</p>
        <Link href="/pastor" className="btn ghost sm">Message the Pastor</Link></div>
    </div>
  );
}
