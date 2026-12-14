import Link from "next/link";
import { asc, desc, gte, lt } from "drizzle-orm";
import { db, schema } from "@/db";
import { fmtDate, fmtDateTime } from "@/lib/format";
import Icon from "@/components/Icon";

export const metadata = { title: "Events" };
const TYPES: Record<string, string> = { SERVICE: "Service", CRUSADE: "Crusade", VIGIL: "Vigil", CONVENTION: "Convention", PROGRAMME: "Programme" };

export default async function Events() {
  const now = new Date(Date.now() - 6 * 3600_000);
  const E = schema.events;
  const upcoming = await db.select().from(E).where(gte(E.startsAt, now)).orderBy(asc(E.startsAt)).limit(30);
  const past = await db.select().from(E).where(lt(E.startsAt, now)).orderBy(desc(E.startsAt)).limit(5);
  return (
    <div className="stack">
      <div className="row between"><h1 style={{ margin: 0 }}>Events & programmes</h1><Link href="/checkin" className="btn sm">Check in</Link></div>
      <div className="list">{upcoming.map((e) => (
        <Link key={e.id} href={`/events/${e.id}`} className="list-item">
          {e.imageUrl ? <img className="thumb" src={e.imageUrl} alt="" /> : <span className="thumb" style={{ flexDirection: "column", fontWeight: 800 }}>
            <span style={{ fontSize: "1.2rem" }}>{fmtDate(e.startsAt, { day: "numeric" })}</span><span className="small">{fmtDate(e.startsAt, { month: "short" })}</span></span>}
          <span className="meta"><strong>{e.title}</strong><span className="muted small">{TYPES[e.type] ?? e.type} · {fmtDateTime(e.startsAt)}{e.venue ? ` · ${e.venue}` : ""}</span></span>
        </Link>))}
        {!upcoming.length && <p className="muted center">No upcoming events yet.</p>}</div>
      {past.length > 0 && <div><h2>Recent</h2><div className="list">{past.map((e) => (
        <Link key={e.id} href={`/events/${e.id}`} className="list-item" style={{ opacity: .7 }}>
          <span className="thumb" style={{ width: 44, height: 44 }}><Icon name="calendar" /></span>
          <span className="meta"><strong>{e.title}</strong><span className="muted small">{fmtDate(e.startsAt)}</span></span></Link>))}</div></div>}
    </div>
  );
}
