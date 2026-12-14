import Link from "next/link";
import { asc, desc, gte, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePerm } from "@/lib/auth";
import { fmtShort, lagosToday } from "@/lib/format";
import ActionForm from "@/components/ActionForm";
import SubmitButton from "@/components/SubmitButton";
import { createSession } from "../events/actions";

export const metadata = { title: "Attendance" };
export default async function Attendance() {
  await requirePerm("attendance");
  const S = schema.attendanceSessions, AT = schema.attendance;
  const sessions = await db.select({ s: S, members: sql<number>`(select count(*)::int from ${AT} where ${AT.sessionId} = ${S.id})` })
    .from(S).orderBy(desc(S.heldOn)).limit(40);
  const events = await db.select().from(schema.events).where(gte(schema.events.startsAt, new Date(Date.now() - 86400_000 * 2))).orderBy(asc(schema.events.startsAt)).limit(20);
  const today = lagosToday();
  const day = new Intl.DateTimeFormat("en-NG", { weekday: "long", timeZone: "Africa/Lagos" }).format(new Date());
  const max = Math.max(1, ...sessions.map((x) => x.s.headcount ?? x.members + x.s.firstTimers));
  return (
    <div className="stack">
      <h1>Service attendance</h1>
      <ActionForm action={createSession} className="card">
        <h2>Start check-in</h2>
        <p className="muted small">Creates a 6-digit code and QR code. Show it on the projector so members can check in from their phones.</p>
        <div className="grid2">
          <div className="field"><label>Service</label><input name="title" defaultValue={`${day === "Sunday" ? "Sunday Service" : `${day} Service`} ${fmtShort(today)}`} required /></div>
          <div className="field"><label>Date</label><input type="date" name="heldOn" defaultValue={today} required /></div>
          <div className="field"><label>Linked event (optional)</label><select name="eventId" defaultValue=""><option value="">—</option>
            {events.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}</select></div>
        </div>
        <SubmitButton className="btn">Start check-in</SubmitButton>
      </ActionForm>
      <div className="card table-wrap"><h2>Recent services</h2><table>
        <thead><tr><th>Date</th><th>Service</th><th>App check-ins</th><th>First timers</th><th>Headcount</th><th style={{ width: "30%" }}></th></tr></thead>
        <tbody>{sessions.map(({ s, members }) => {
          const total = s.headcount ?? members + s.firstTimers;
          return <tr key={s.id}><td>{fmtShort(s.heldOn)}</td><td><Link href={`/admin/attendance/${s.id}`}><strong>{s.title}</strong></Link>{s.open && <span className="pill ok" style={{ marginLeft: 6 }}>open</span>}</td>
            <td>{members}</td><td>{s.firstTimers}</td><td>{s.headcount ?? "—"}</td>
            <td><div className="progress"><span style={{ width: `${(total / max) * 100}%` }} /></div></td></tr>;
        })}{!sessions.length && <tr><td colSpan={6} className="muted center">No services recorded yet.</td></tr>}</tbody></table></div>
    </div>
  );
}
