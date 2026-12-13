import Link from "next/link";
import { and, asc, desc, eq, like } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { fmtShort, lagosToday, naira, fmtMonth } from "@/lib/format";
import { recentMonths } from "@/lib/giving";
import CopyButton from "@/components/CopyButton";
import GiveForm from "./GiveForm";

export const metadata = { title: "Give" };
const pill = (s: string) => s === "CONFIRMED" ? "ok" : s === "PENDING" ? "warn" : "bad";

export default async function Give({ searchParams }: { searchParams: { project?: string; year?: string } }) {
  const [u, s] = await Promise.all([requireUser(), getSettings()]);
  const cats = await db.select().from(schema.givingCategories).where(eq(schema.givingCategories.active, true)).orderBy(asc(schema.givingCategories.name));
  const projects = await db.select().from(schema.projects).where(eq(schema.projects.status, "ACTIVE")).orderBy(desc(schema.projects.createdAt));
  const options = [
    ...cats.filter((c) => c.type === "TITHE").map((c) => ({ value: `cat:${c.id}`, label: c.name, tithe: true })),
    ...cats.filter((c) => c.type !== "TITHE" && c.type !== "PROJECT").map((c) => ({ value: `cat:${c.id}`, label: c.name, tithe: false })),
    ...projects.map((p) => ({ value: `proj:${p.id}`, label: `Project: ${p.title}`, tithe: false })),
  ];
  const p = schema.payments;
  const mine = await db.select({ pay: p, cat: schema.givingCategories.name, proj: schema.projects.title }).from(p)
    .leftJoin(schema.givingCategories, eq(p.categoryId, schema.givingCategories.id))
    .leftJoin(schema.projects, eq(p.projectId, schema.projects.id))
    .where(eq(p.userId, u.id)).orderBy(desc(p.createdAt)).limit(30);
  const year = /^\d{4}$/.test(searchParams.year ?? "") ? searchParams.year! : lagosToday().slice(0, 4);
  const tithes = await db.select({ m: p.forMonth, a: p.amount, st: p.status }).from(p)
    .innerJoin(schema.givingCategories, eq(p.categoryId, schema.givingCategories.id))
    .where(and(eq(p.userId, u.id), eq(schema.givingCategories.type, "TITHE"), like(p.forMonth, `${year}-%`)));
  const months = Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`);

  return (
    <div className="stack">
      <div className="tabs"><Link href="/give" className="on">Give</Link><Link href="/give/projects">Church projects</Link></div>
      <section className="hero">
        <p className="muted small" style={{ margin: 0 }}>"Bring ye all the tithes into the storehouse…" — Malachi 3:10</p>
        {s.accountNumber ? <>
          <div className="section-title" style={{ color: "#fff", opacity: .8 }}>Church account</div>
          <div style={{ fontSize: "1.6rem", fontWeight: 800, letterSpacing: ".05em" }}>{s.accountNumber}</div>
          <div>{s.bankName} · {s.accountName}</div>
          <div style={{ marginTop: ".6rem" }}><CopyButton text={s.accountNumber} label="Copy account number" /></div>
        </> : <p>The church has not added its bank account yet.</p>}
      </section>
      {options.length > 0 && <GiveForm options={options} months={recentMonths()} name={u.fullName} today={lagosToday()}
        defaultWhat={searchParams.project ? `proj:${searchParams.project}` : undefined} />}

      <section className="card">
        <div className="row between"><h2 style={{ margin: 0 }}>My tithe record {year}</h2>
          <div className="tabs">{[Number(year) - 1, Number(year)].map((y) => <Link key={y} href={`/give?year=${y}`} className={String(y) === year ? "on" : ""}>{y}</Link>)}</div></div>
        <div className="tiles" style={{ marginTop: ".75rem", gridTemplateColumns: "repeat(4,1fr)" }}>
          {months.map((m) => {
            const rows = tithes.filter((t) => t.m === m);
            const ok = rows.filter((r) => r.st === "CONFIRMED").reduce((a, r) => a + Number(r.a), 0);
            const pend = rows.some((r) => r.st === "PENDING");
            return <div key={m} className="card flat center" style={{ padding: ".5rem", background: ok ? "#E3F4EA" : pend ? "#FFF1DC" : undefined }}>
              <div className="small" style={{ fontWeight: 700 }}>{fmtMonth(m).slice(0, 3)}</div>
              <div className="small">{ok ? naira(ok) : pend ? "Pending" : "—"}</div></div>;
          })}
        </div>
      </section>

      <section>
        <h2>My giving history</h2>
        <div className="list">{mine.map(({ pay, cat, proj }) => (
          <div key={pay.id} className="list-item">
            <span className="meta"><strong>{proj ? `Project: ${proj}` : cat}{pay.forMonth ? ` · ${fmtMonth(pay.forMonth)}` : ""}</strong>
              <span className="muted small">{fmtShort(pay.createdAt)}{pay.status === "REJECTED" && pay.rejectReason ? ` · ${pay.rejectReason}` : ""}</span></span>
            <span style={{ textAlign: "right" }}><strong>{naira(pay.amount)}</strong><br />
              {pay.status === "CONFIRMED"
                ? <Link href={`/give/receipt/${pay.id}`} className="pill ok">Receipt</Link>
                : <span className={`pill ${pill(pay.status)}`}>{pay.status.toLowerCase()}</span>}</span>
          </div>))}
          {!mine.length && <p className="muted small">Your tithes and offerings will be listed here.</p>}
        </div>
      </section>
    </div>
  );
}
