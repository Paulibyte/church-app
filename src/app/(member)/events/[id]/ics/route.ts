import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { getSettings } from "@/lib/settings";

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const esc = (s: string) => s.replace(/[\;,]/g, (m) => "\\" + m).replace(/\n/g, "\\n");

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const [e] = await db.select().from(schema.events).where(eq(schema.events.id, params.id));
  if (!e) return new Response("Not found", { status: 404 });
  const s = await getSettings();
  const end = e.endsAt ?? new Date(e.startsAt.getTime() + 2 * 3600_000);
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Church App//EN", "BEGIN:VEVENT", `UID:${e.id}@church-app`,
    `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(e.startsAt)}`, `DTEND:${stamp(end)}`, `SUMMARY:${esc(e.title)} — ${esc(s.shortName)}`,
    `LOCATION:${esc(e.venue ?? s.address ?? "")}`, `DESCRIPTION:${esc(e.description ?? "")}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  return new Response(ics, { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="event.ics"` } });
}
