import Link from "next/link";
import { and, asc, desc, eq, gte, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { lagosToday, fmtDate, fmtDateTime } from "@/lib/format";
import ModuleTiles from "@/components/ModuleTiles";
import SermonRow from "@/components/SermonRow";
import AnnouncementCard from "@/components/AnnouncementCard";
import { announcementsFor } from "@/lib/announcements";

function greeting() {
  const h = Number(new Intl.DateTimeFormat("en-NG", { hour: "numeric", hour12: false, timeZone: "Africa/Lagos" }).format(new Date()));
  return h < 12 ? "Good morning" : h < 16 ? "Good afternoon" : "Good evening";
}

export default async function Home({ searchParams }: { searchParams: { e?: string } }) {
  const [u, s] = await Promise.all([requireUser(), getSettings()]);
  const today = lagosToday();
  const [dev] = await db.select().from(schema.devotions).where(and(eq(schema.devotions.date, today), eq(schema.devotions.published, true)));
  const [sermon] = await db.select().from(schema.sermons).where(eq(schema.sermons.published, true)).orderBy(desc(schema.sermons.preachedOn)).limit(1);
  const m = schema.chatMessages, t = schema.chatThreads;
  const [{ unread }] = await db.select({ unread: sql<number>`count(*)::int` }).from(m).innerJoin(t, eq(m.threadId, t.id))
    .where(and(eq(t.memberId, u.id), sql`${m.senderId} <> ${u.id}`, sql`${m.readAt} is null`));
  const notices = await announcementsFor(u, 3);
  const [nextEvent] = await db.select().from(schema.events).where(gte(schema.events.startsAt, new Date())).orderBy(asc(schema.events.startsAt)).limit(1);
  return (
    <div className="stack">
      {searchParams.e === "forbidden" && <div className="alert bad">You don't have access to that page.</div>}
      <section className="hero">
        <p className="muted small" style={{ margin: 0 }}>{fmtDate(today)}</p>
        <h1 className="serif">{greeting()}, {u.fullName.split(" ")[0]}</h1>
        <p className="muted" style={{ margin: 0 }}>Welcome to {s.name}.</p>
        {s.livestreamUrl && <Link href="/live" className="btn accent sm" style={{ marginTop: ".75rem" }}>● Watch live</Link>}
      </section>
      {unread > 0 && <Link href="/pastor" className="alert info" style={{ display: "block" }}>💬 You have {unread} new message{unread > 1 ? "s" : ""} from the pastor.</Link>}
      <Link href="/word" className="card" style={{ display: "block", color: "var(--ink)" }}>
        <div className="row between"><span className="section-title" style={{ margin: 0 }}>Today's devotion</span><span className="small">Read →</span></div>
        {dev ? <><h2 className="serif" style={{ margin: ".35rem 0" }}>{dev.title}</h2>
          <p className="muted small" style={{ margin: 0 }}>{dev.scriptureRef}{dev.scriptureText ? ` — ${dev.scriptureText.slice(0, 120)}${dev.scriptureText.length > 120 ? "…" : ""}` : ""}</p></>
          : <p className="muted small" style={{ marginTop: ".4rem" }}>Today's devotion will be posted soon. Tap to read recent ones.</p>}
      </Link>
      {notices.length > 0 && <div className="stack" style={{ gap: ".6rem" }}>
        <div className="row between"><h2 style={{ margin: 0 }}>Announcements</h2><Link href="/announcements" className="small">All →</Link></div>
        {notices.map((r) => <AnnouncementCard key={r.a.id} r={r} short />)}</div>}
      {nextEvent && <Link href={`/events/${nextEvent.id}`} className="card row between" style={{ color: "var(--ink)" }}>
        <span><span className="section-title" style={{ margin: 0 }}>Coming up</span><br /><strong>{nextEvent.title}</strong><br />
          <span className="muted small">{fmtDateTime(nextEvent.startsAt)}{nextEvent.venue ? ` · ${nextEvent.venue}` : ""}</span></span><span className="small">Details →</span></Link>}
      <ModuleTiles />
      {sermon && <div><div className="row between"><h2 style={{ margin: 0 }}>Latest sermon</h2><Link href="/word/sermons" className="small">All sermons →</Link></div>
        <div style={{ marginTop: ".5rem" }}><SermonRow s={sermon} /></div></div>}
      <section className="card"><h2>Service times</h2>
        {s.serviceTimes.split("\n").filter(Boolean).map((l) => <p key={l} style={{ margin: ".2rem 0" }}>{l}</p>)}</section>
    </div>
  );
}
