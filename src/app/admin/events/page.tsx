import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePerm } from "@/lib/auth";
import { fmtDateTime } from "@/lib/format";

export const metadata = { title: "Events" };
export default async function EventsAdmin({ searchParams }: { searchParams: { saved?: string } }) {
  await requirePerm("attendance");
  const R = schema.eventRsvps;
  const list = await db.select({ e: schema.events, people: sql<number>`(select coalesce(sum(1 + ${R.guests}),0)::int from ${R} where ${R.eventId} = ${schema.events.id})` })
    .from(schema.events).orderBy(desc(schema.events.startsAt)).limit(100);
  return (
    <div className="stack">
      <div className="row between"><h1 style={{ margin: 0 }}>Events & programmes</h1>
        <div className="row"><Link href="/admin/attendance" className="btn ghost">Attendance</Link><Link href="/admin/events/new" className="btn">+ New event</Link></div></div>
      {searchParams.saved && <div className="alert ok">Event saved.</div>}
      <div className="card table-wrap"><table>
        <thead><tr><th>When</th><th>Event</th><th>Type</th><th>RSVPs</th><th></th></tr></thead>
        <tbody>{list.map(({ e, people }) => (
          <tr key={e.id}><td>{fmtDateTime(e.startsAt)}</td><td><strong>{e.title}</strong>{e.venue && <div className="muted small">{e.venue}</div>}</td>
            <td>{e.type.toLowerCase()}</td><td>{e.rsvpEnabled ? people : "—"}</td><td><Link href={`/admin/events/${e.id}`} className="btn ghost sm">Edit</Link></td></tr>))}
          {!list.length && <tr><td colSpan={5} className="muted center">No events yet.</td></tr>}</tbody></table></div>
    </div>
  );
}
