import { asc, eq, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { chooseCell, joinDepartment } from "./actions";

export const metadata = { title: "Departments & fellowships" };
export default async function Groups() {
  const u = await requireUser();
  const D = schema.departments, DM = schema.departmentMembers, leader = alias(schema.users, "leader");
  const depts = await db.select({ d: D, leader: leader.fullName, n: sql<number>`(select count(*)::int from ${DM} where ${DM.departmentId} = ${D.id})`,
    mine: sql<boolean>`exists(select 1 from ${DM} where ${DM.departmentId} = ${D.id} and ${DM.userId} = ${u.id})` })
    .from(D).leftJoin(leader, eq(D.leaderId, leader.id)).orderBy(asc(D.name));
  const C = schema.cellGroups;
  const cells = await db.select({ c: C, leader: leader.fullName, phone: leader.phone }).from(C).leftJoin(leader, eq(C.leaderId, leader.id)).orderBy(asc(C.name));
  const myCell = cells.find((c) => c.c.id === u.cellGroupId);
  return (
    <div className="stack">
      <h1>Departments & fellowships</h1>
      <section className="card">
        <h2>My house fellowship / cell</h2>
        {myCell ? <p><strong>{myCell.c.name}</strong>{myCell.c.area ? ` · ${myCell.c.area}` : ""}<br />
          <span className="muted small">{myCell.c.meetingDay ? `Meets ${myCell.c.meetingDay}` : ""}{myCell.leader ? ` · Leader: ${myCell.leader}` : ""}
            {myCell.phone && <> · <a href={`tel:${myCell.phone}`}>{myCell.phone}</a></>}</span></p>
          : <p className="muted small">Choose the fellowship nearest to where you live.</p>}
        {cells.length > 0 ? <form action={chooseCell} className="row">
          <select name="cellGroupId" defaultValue={u.cellGroupId ?? ""} style={{ flex: 1 }}><option value="">— None —</option>
            {cells.map(({ c }) => <option key={c.id} value={c.id}>{c.name}{c.area ? ` (${c.area})` : ""}</option>)}</select>
          <button className="btn sm">Save</button></form> : <p className="muted small">The church has not added fellowships yet.</p>}
      </section>
      <section>
        <h2>Departments / units</h2>
        <p className="muted small">Join the units you serve in to receive their announcements.</p>
        <div className="list">{depts.map(({ d, leader: l, n, mine }) => (
          <form key={d.id} action={joinDepartment} className="list-item">
            <input type="hidden" name="departmentId" value={d.id} />
            <span className="meta"><strong>{d.name}{mine && " ✔"}</strong><span className="muted small">{n} member{n === 1 ? "" : "s"}{l ? ` · Leader: ${l}` : ""}{d.description ? ` · ${d.description}` : ""}</span></span>
            {mine ? <button name="leave" value="1" className="btn ghost sm">Leave</button> : <button className="btn sm">Join</button>}
          </form>))}</div>
      </section>
    </div>
  );
}
