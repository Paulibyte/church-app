import { asc, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePerm } from "@/lib/auth";
import { can } from "@/lib/roles";
import { fmtShort } from "@/lib/format";
import ActionForm from "@/components/ActionForm";
import SubmitButton from "@/components/SubmitButton";
import { deleteAnnouncement, postAnnouncement } from "./actions";

export const metadata = { title: "Announcements" };
export default async function AnnouncementsAdmin() {
  const u = await requirePerm("announce");
  const wide = can(u.role, "moderate");
  const depts = await db.select().from(schema.departments).where(wide ? undefined : eq(schema.departments.leaderId, u.id)).orderBy(asc(schema.departments.name));
  const cells = await db.select().from(schema.cellGroups).where(wide ? undefined : eq(schema.cellGroups.leaderId, u.id)).orderBy(asc(schema.cellGroups.name));
  const A = schema.announcements;
  const list = await db.select({ a: A, dept: schema.departments.name, cell: schema.cellGroups.name, author: schema.users.fullName }).from(A)
    .leftJoin(schema.departments, eq(A.departmentId, schema.departments.id)).leftJoin(schema.cellGroups, eq(A.cellGroupId, schema.cellGroups.id))
    .leftJoin(schema.users, eq(A.authorId, schema.users.id)).where(wide ? undefined : eq(A.authorId, u.id)).orderBy(desc(A.publishedAt)).limit(100);
  return (
    <div className="stack">
      <h1>Announcements</h1>
      <ActionForm action={postAnnouncement} className="card">
        <div className="grid2">
          <div className="field"><label>Title</label><input name="title" required /></div>
          <div className="field"><label>Send to</label><select name="target">
            {wide && <option value="ALL">Whole church</option>}
            {depts.length > 0 && <optgroup label="Department">{depts.map((d) => <option key={d.id} value={`dept:${d.id}`}>{d.name}</option>)}</optgroup>}
            {cells.length > 0 && <optgroup label="Fellowship">{cells.map((c) => <option key={c.id} value={`cell:${c.id}`}>{c.name}</option>)}</optgroup>}
          </select></div>
        </div>
        <div className="field"><label>Message</label><textarea name="body" rows={5} required /></div>
        {wide && <label className="row" style={{ fontWeight: 400, marginBottom: "1rem" }}><input type="checkbox" name="pinned" /> Pin to the top of members' home screen</label>}
        <SubmitButton className="btn">Post announcement</SubmitButton>
      </ActionForm>
      <div className="card table-wrap"><table>
        <thead><tr><th>Date</th><th>Title</th><th>To</th><th>By</th><th></th></tr></thead>
        <tbody>{list.map(({ a, dept, cell, author }) => (
          <tr key={a.id}><td>{fmtShort(a.publishedAt)}</td><td>{a.pinned && "📌 "}<strong>{a.title}</strong></td><td>{dept ?? cell ?? "Whole church"}</td><td className="small">{author}</td>
            <td><form action={deleteAnnouncement}><input type="hidden" name="id" value={a.id} /><button className="btn ghost sm">Delete</button></form></td></tr>))}
          {!list.length && <tr><td colSpan={5} className="muted center">No announcements yet.</td></tr>}</tbody></table></div>
    </div>
  );
}
