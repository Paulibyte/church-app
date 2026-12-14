import Link from "next/link";
import { asc, eq, inArray, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePerm } from "@/lib/auth";
import ActionForm from "@/components/ActionForm";
import SubmitButton from "@/components/SubmitButton";
import { deleteGroup, saveCell, saveDepartment } from "./actions";

export const metadata = { title: "Departments & cells" };
type L = { id: string; fullName: string }[];

function LeaderSelect({ leaders, value }: { leaders: L; value?: string | null }) {
  return <select name="leaderId" defaultValue={value ?? ""}><option value="">— No leader —</option>
    {leaders.map((l) => <option key={l.id} value={l.id}>{l.fullName}</option>)}</select>;
}

export default async function GroupsAdmin({ searchParams }: { searchParams: { dept?: string; cell?: string } }) {
  await requirePerm("manageMembers");
  const leaders = await db.select({ id: schema.users.id, fullName: schema.users.fullName }).from(schema.users)
    .where(eq(schema.users.status, "ACTIVE")).orderBy(asc(schema.users.fullName));
  const D = schema.departments, DM = schema.departmentMembers, C = schema.cellGroups;
  const depts = await db.select({ d: D, n: sql<number>`(select count(*)::int from ${DM} where ${DM.departmentId} = ${D.id})` }).from(D).orderBy(asc(D.name));
  const cells = await db.select({ c: C, n: sql<number>`(select count(*)::int from ${schema.users} where ${schema.users.cellGroupId} = ${C.id})` }).from(C).orderBy(asc(C.name));
  const roster = searchParams.dept
    ? await db.select({ name: schema.users.fullName, phone: schema.users.phone, title: DM.title }).from(DM).innerJoin(schema.users, eq(DM.userId, schema.users.id)).where(eq(DM.departmentId, searchParams.dept)).orderBy(asc(schema.users.fullName))
    : searchParams.cell ? await db.select({ name: schema.users.fullName, phone: schema.users.phone, title: sql<string | null>`null` }).from(schema.users).where(eq(schema.users.cellGroupId, searchParams.cell)).orderBy(asc(schema.users.fullName)) : null;
  const rosterName = depts.find((x) => x.d.id === searchParams.dept)?.d.name ?? cells.find((x) => x.c.id === searchParams.cell)?.c.name;
  void inArray;
  return (
    <div className="stack">
      <div className="row between"><h1 style={{ margin: 0 }}>Departments & cell groups</h1><Link href="/admin/announcements" className="btn ghost">Announcements</Link></div>
      <p className="muted small">Tip: give a leader the "Dept / Cell Leader" role in Members so they can post announcements to their unit and take attendance.</p>
      {roster && <div className="card table-wrap"><h2>{rosterName}: {roster.length} members</h2><table><tbody>
        {roster.map((r) => <tr key={r.phone}><td>{r.name}{r.title && <span className="pill" style={{ marginLeft: 6 }}>{r.title}</span>}</td><td>{r.phone}</td></tr>)}</tbody></table></div>}
      <section className="card">
        <h2>Departments / units ({depts.length})</h2>
        {depts.map(({ d, n }) => (
          <details key={d.id} style={{ borderBottom: "1px solid var(--line)", padding: ".5rem 0" }}>
            <summary className="row between" style={{ cursor: "pointer" }}><strong>{d.name}</strong><Link href={`/admin/groups?dept=${d.id}`} className="small">{n} members →</Link></summary>
            <ActionForm action={saveDepartment} className="grid2"><input type="hidden" name="id" value={d.id} />
              <div className="field"><label>Name</label><input name="name" defaultValue={d.name} /></div>
              <div className="field"><label>Leader</label><LeaderSelect leaders={leaders} value={d.leaderId} /></div>
              <div className="field"><label>Description</label><input name="description" defaultValue={d.description ?? ""} /></div>
              <div><SubmitButton className="btn sm">Save</SubmitButton></div></ActionForm>
            <form action={deleteGroup}><input type="hidden" name="id" value={d.id} /><button className="btn danger sm">Delete {d.name}</button></form>
          </details>))}
        <ActionForm action={saveDepartment} className="grid2" ><input type="hidden" name="id" value="" />
          <div className="field"><label>New department</label><input name="name" placeholder="e.g. Drama Ministry" /></div>
          <div className="field"><label>Leader</label><LeaderSelect leaders={leaders} /></div>
          <div className="field"><label>Description</label><input name="description" /></div>
          <div><SubmitButton className="btn sm">Add department</SubmitButton></div></ActionForm>
      </section>
      <section className="card">
        <h2>House fellowships / cells ({cells.length})</h2>
        {cells.map(({ c, n }) => (
          <details key={c.id} style={{ borderBottom: "1px solid var(--line)", padding: ".5rem 0" }}>
            <summary className="row between" style={{ cursor: "pointer" }}><strong>{c.name}{c.area ? ` · ${c.area}` : ""}</strong><Link href={`/admin/groups?cell=${c.id}`} className="small">{n} members →</Link></summary>
            <ActionForm action={saveCell} className="grid2"><input type="hidden" name="id" value={c.id} />
              <div className="field"><label>Name</label><input name="name" defaultValue={c.name} /></div>
              <div className="field"><label>Area</label><input name="area" defaultValue={c.area ?? ""} /></div>
              <div className="field"><label>Meeting day & time</label><input name="meetingDay" defaultValue={c.meetingDay ?? ""} /></div>
              <div className="field"><label>Leader</label><LeaderSelect leaders={leaders} value={c.leaderId} /></div>
              <div><SubmitButton className="btn sm">Save</SubmitButton></div></ActionForm>
            <form action={deleteGroup}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="kind" value="cell" /><button className="btn danger sm">Delete {c.name}</button></form>
          </details>))}
        <ActionForm action={saveCell} className="grid2"><input type="hidden" name="id" value="" />
          <div className="field"><label>New fellowship</label><input name="name" placeholder="e.g. World Bank Cell" /></div>
          <div className="field"><label>Area</label><input name="area" placeholder="e.g. World Bank, Owerri" /></div>
          <div className="field"><label>Meeting day & time</label><input name="meetingDay" placeholder="Thursdays 5pm" /></div>
          <div className="field"><label>Leader</label><LeaderSelect leaders={leaders} /></div>
          <div><SubmitButton className="btn sm">Add fellowship</SubmitButton></div></ActionForm>
      </section>
    </div>
  );
}
