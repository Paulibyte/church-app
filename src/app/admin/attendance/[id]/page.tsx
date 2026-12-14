import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { and, asc, eq, ilike, notInArray, or } from "drizzle-orm";
import QRCode from "qrcode";
import { db, schema } from "@/db";
import { requirePerm } from "@/lib/auth";
import { fmtDate, fmtDateTime } from "@/lib/format";
import AutoRefresh from "@/components/AutoRefresh";
import { markPresent, updateSession } from "../../events/actions";

export default async function Session({ params, searchParams }: { params: { id: string }; searchParams: { q?: string } }) {
  await requirePerm("attendance");
  const [s] = await db.select().from(schema.attendanceSessions).where(eq(schema.attendanceSessions.id, params.id));
  if (!s) notFound();
  const h = headers();
  const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
  const url = `${origin}/checkin?code=${s.checkinCode}`;
  const qr = await QRCode.toString(url, { type: "svg", margin: 1, width: 260 });
  const present = await db.select({ id: schema.users.id, name: schema.users.fullName, method: schema.attendance.method, at: schema.attendance.checkedAt })
    .from(schema.attendance).innerJoin(schema.users, eq(schema.attendance.userId, schema.users.id))
    .where(eq(schema.attendance.sessionId, s.id)).orderBy(asc(schema.users.fullName));
  const q = (searchParams.q ?? "").trim();
  const found = q.length >= 2 ? await db.select({ id: schema.users.id, name: schema.users.fullName, phone: schema.users.phone }).from(schema.users)
    .where(and(eq(schema.users.status, "ACTIVE"), or(ilike(schema.users.fullName, `%${q}%`), ilike(schema.users.phone, `%${q.replace(/^0/, "")}%`)),
      present.length ? notInArray(schema.users.id, present.map((p) => p.id)) : undefined)).limit(10) : [];
  return (
    <div className="stack">
      {s.open && <AutoRefresh seconds={10} />}
      <Link href="/admin/attendance" className="small">← Attendance</Link>
      <div className="row between"><div><h1 style={{ marginBottom: 0 }}>{s.title}</h1><span className="muted">{fmtDate(s.heldOn)}</span></div>
        <form action={updateSession}><input type="hidden" name="id" value={s.id} />
          <button name="open" value={s.open ? "0" : "1"} className={`btn ${s.open ? "danger" : ""} sm`}>{s.open ? "Close check-in" : "Reopen check-in"}</button></form></div>
      <div className="grid2" style={{ gap: "1rem" }}>
        <div className="card center">
          <div className="muted small">Check-in code</div>
          <div style={{ fontSize: "3.2rem", fontWeight: 900, letterSpacing: ".2em", color: "var(--primary)" }}>{s.checkinCode}</div>
          <div style={{ display: "inline-block", background: "#fff", padding: 8, borderRadius: 12 }} dangerouslySetInnerHTML={{ __html: qr }} />
          <p className="muted small">Scan with your phone camera, or open the app → Events → Check in</p>
        </div>
        <div className="card">
          <div className="stats"><div className="stat"><div className="muted small">Checked in</div><div className="n">{present.length}</div></div>
            <div className="stat"><div className="muted small">First timers</div><div className="n">{s.firstTimers}</div></div></div>
          <form action={updateSession} className="grid2" style={{ marginTop: "1rem" }}><input type="hidden" name="id" value={s.id} />
            <div className="field"><label>First timers</label><input name="firstTimers" type="number" min={0} defaultValue={s.firstTimers} /></div>
            <div className="field"><label>Total headcount (ushers)</label><input name="headcount" type="number" min={0} defaultValue={s.headcount ?? ""} /></div>
            <button className="btn sm">Save counts</button></form>
          <div className="section-title">Usher: mark a member present</div>
          <form className="row"><input name="q" defaultValue={q} placeholder="Name or phone" style={{ flex: 1 }} /><button className="btn ghost sm">Find</button></form>
          {found.map((f) => <form key={f.id} action={markPresent} className="row between" style={{ marginTop: ".4rem" }}>
            <input type="hidden" name="sessionId" value={s.id} /><input type="hidden" name="userId" value={f.id} />
            <span>{f.name} <span className="muted small">{f.phone}</span></span><button className="btn sm">Present</button></form>)}
          {q.length >= 2 && !found.length && <p className="muted small">No match (or already present).</p>}
        </div>
      </div>
      <div className="card table-wrap"><h2>Present ({present.length})</h2><table><tbody>
        {present.map((p) => <tr key={p.id}><td>{p.name}</td><td className="muted small">{p.method === "USHER" ? "by usher" : "self"} · {fmtDateTime(p.at)}</td>
          <td><form action={markPresent}><input type="hidden" name="sessionId" value={s.id} /><input type="hidden" name="userId" value={p.id} />
            <button name="remove" value="1" className="btn ghost sm">Remove</button></form></td></tr>)}</tbody></table></div>
    </div>
  );
}
