import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePerm } from "@/lib/auth";
import ActionForm from "@/components/ActionForm";
import SubmitButton from "@/components/SubmitButton";
import { deleteEvent, saveEvent } from "../actions";

const local = (d?: Date | null) => d ? new Date(d.getTime() + 3600_000).toISOString().slice(0, 16) : "";

export default async function EditEvent({ params }: { params: { id: string } }) {
  await requirePerm("attendance");
  const isNew = params.id === "new";
  const [e] = isNew ? [] : await db.select().from(schema.events).where(eq(schema.events.id, params.id));
  if (!isNew && !e) notFound();
  const rsvps = e ? await db.select({ name: schema.users.fullName, phone: schema.users.phone, guests: schema.eventRsvps.guests }).from(schema.eventRsvps)
    .innerJoin(schema.users, eq(schema.eventRsvps.userId, schema.users.id)).where(eq(schema.eventRsvps.eventId, e.id)) : [];
  return (
    <div className="stack">
      <Link href="/admin/events" className="small">← Events</Link>
      <h1>{isNew ? "New event" : "Edit event"}</h1>
      <ActionForm action={saveEvent} className="card">
        <input type="hidden" name="id" value={e?.id ?? ""} /><input type="hidden" name="currentImage" value={e?.imageUrl ?? ""} />
        <div className="grid2">
          <div className="field"><label>Title</label><input name="title" defaultValue={e?.title} placeholder="e.g. December Holy Ghost Night" required /></div>
          <div className="field"><label>Type</label><select name="type" defaultValue={e?.type ?? "PROGRAMME"}>
            {["SERVICE", "CRUSADE", "VIGIL", "CONVENTION", "PROGRAMME"].map((t) => <option key={t} value={t}>{t[0] + t.slice(1).toLowerCase()}</option>)}</select></div>
          <div className="field"><label>Starts</label><input type="datetime-local" name="startsAt" defaultValue={local(e?.startsAt)} required /></div>
          <div className="field"><label>Ends (optional)</label><input type="datetime-local" name="endsAt" defaultValue={local(e?.endsAt)} /></div>
          <div className="field"><label>Venue</label><input name="venue" defaultValue={e?.venue ?? ""} placeholder="Church auditorium" /></div>
          <div className="field"><label>Flyer / photo</label><input type="file" name="image" accept="image/*" /></div>
        </div>
        <div className="field"><label>Description</label><textarea name="description" rows={5} defaultValue={e?.description ?? ""} /></div>
        <label className="row" style={{ fontWeight: 400, marginBottom: "1rem" }}><input type="checkbox" name="rsvpEnabled" defaultChecked={e?.rsvpEnabled ?? false} /> Members can register (RSVP) for this event</label>
        <SubmitButton className="btn">Save event</SubmitButton>
      </ActionForm>
      {rsvps.length > 0 && <div className="card table-wrap"><h2>Registered ({rsvps.reduce((a, r) => a + 1 + r.guests, 0)} people)</h2><table><tbody>
        {rsvps.map((r) => <tr key={r.phone}><td>{r.name}</td><td>{r.phone}</td><td>{r.guests ? `+${r.guests} guests` : ""}</td></tr>)}</tbody></table></div>}
      {e && <form action={deleteEvent}><input type="hidden" name="id" value={e.id} /><button className="btn danger sm">Delete event</button></form>}
    </div>
  );
}
