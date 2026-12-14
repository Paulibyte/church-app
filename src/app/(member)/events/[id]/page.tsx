import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { fmtDate, fmtDateTime, paras } from "@/lib/format";
import { rsvp } from "../actions";

export default async function Event({ params }: { params: { id: string } }) {
  const u = await requireUser();
  const [e] = await db.select().from(schema.events).where(eq(schema.events.id, params.id));
  if (!e) notFound();
  const R = schema.eventRsvps;
  const [mine] = await db.select().from(R).where(and(eq(R.eventId, e.id), eq(R.userId, u.id)));
  const [{ people }] = await db.select({ people: sql<number>`coalesce(sum(1 + ${R.guests}),0)::int` }).from(R).where(eq(R.eventId, e.id));
  const upcoming = e.startsAt.getTime() > Date.now();
  return (
    <div className="stack">
      <Link href="/events" className="small">← Events</Link>
      {e.imageUrl && <img src={e.imageUrl} alt="" style={{ width: "100%", borderRadius: 14, maxHeight: 320, objectFit: "cover" }} />}
      <article className="card">
        <span className="pill accent">{e.type.toLowerCase()}</span>
        <h1 className="serif" style={{ marginTop: ".4rem" }}>{e.title}</h1>
        <p><strong>🗓 {fmtDate(e.startsAt)}</strong><br />🕘 {fmtDateTime(e.startsAt)}{e.endsAt ? ` – ${fmtDateTime(e.endsAt)}` : ""}{e.venue && <><br />📍 {e.venue}</>}</p>
        {paras(e.description).map((p, i) => <p key={i}>{p}</p>)}
        <div className="row"><a className="btn ghost sm" href={`/events/${e.id}/ics`}>Add to my calendar</a></div>
      </article>
      {e.rsvpEnabled && upcoming && <form action={rsvp} className="card">
        <input type="hidden" name="eventId" value={e.id} />
        <h2>{mine ? "You're attending ✔" : "Will you attend?"}</h2>
        <p className="muted small">{people} people registered so far.</p>
        <div className="row"><label style={{ margin: 0 }}>Bringing guests?</label>
          <select name="guests" defaultValue={mine?.guests ?? 0} style={{ width: 90 }}>{Array.from({ length: 11 }, (_, i) => <option key={i} value={i}>{i}</option>)}</select>
          <button className="btn">{mine ? "Update" : "Yes, I'll be there"}</button>
          {mine && <button name="cancel" value="1" className="btn ghost">Can't make it</button>}</div>
      </form>}
    </div>
  );
}
