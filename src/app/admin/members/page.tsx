import Link from "next/link";
import { and, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePerm } from "@/lib/auth";
import { can, ROLE_LABELS } from "@/lib/roles";
import { setRole, setStatus } from "./actions";
import ResetPassword from "./ResetPassword";

export const metadata = { title: "Members" };
const STATUSES = ["ALL", "PENDING", "ACTIVE", "SUSPENDED"] as const;

export default async function Members({ searchParams }: { searchParams: { q?: string; status?: string } }) {
  const actor = await requirePerm("manageMembers");
  const status = STATUSES.includes(searchParams.status as never) ? searchParams.status! : "ALL";
  const q = (searchParams.q ?? "").trim();
  const where: SQL[] = [];
  if (status !== "ALL") where.push(eq(schema.users.status, status as "ACTIVE"));
  if (q) where.push(or(ilike(schema.users.fullName, `%${q}%`), ilike(schema.users.phone, `%${q.replace(/^0/, "")}%`))!);
  const list = await db.select().from(schema.users).where(where.length ? and(...where) : undefined)
    .orderBy(desc(schema.users.createdAt)).limit(200);
  const canRoles = can(actor.role, "manageRoles");

  return (
    <div className="stack">
      <h1>Members</h1>
      <form className="row card flat" style={{ padding: ".75rem" }}>
        <input name="q" defaultValue={q} placeholder="Search name or phone" className="grow" style={{ flex: 1, minWidth: 180 }} />
        <select name="status" defaultValue={status} style={{ width: "auto" }}>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <button className="btn">Filter</button>
      </form>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Phone</th><th>Role</th><th>Status</th><th>Joined</th><th></th></tr></thead>
          <tbody>
            {list.map((m) => {
              const self = m.id === actor.id;
              return (
                <tr key={m.id}>
                  <td><strong>{m.fullName}</strong>{m.email && <div className="muted small">{m.email}</div>}</td>
                  <td>{m.phone}</td>
                  <td>{canRoles && !self ? (
                    <form action={setRole} className="row" style={{ gap: ".3rem", flexWrap: "nowrap" }}>
                      <input type="hidden" name="id" value={m.id} />
                      <select name="role" defaultValue={m.role} style={{ padding: ".35rem", width: "auto" }}>
                        {schema.roleEnum.enumValues.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                      </select><button className="btn ghost sm">Set</button>
                    </form>) : ROLE_LABELS[m.role]}</td>
                  <td><span className={`pill ${m.status === "ACTIVE" ? "ok" : m.status === "PENDING" ? "warn" : "bad"}`}>{m.status}</span></td>
                  <td className="small muted">{m.createdAt.toLocaleDateString("en-NG")}</td>
                  <td>{!self && <form action={setStatus} className="row" style={{ gap: ".3rem", flexWrap: "nowrap" }}>
                    <input type="hidden" name="id" value={m.id} />
                    {m.status !== "ACTIVE" && <button name="status" value="ACTIVE" className="btn sm">{m.status === "PENDING" ? "Approve" : "Restore"}</button>}
                    {m.status !== "SUSPENDED" && <button name="status" value="SUSPENDED" className="btn ghost sm">Suspend</button>}
                  </form>}{!self && <ResetPassword id={m.id} name={m.fullName.split(" ")[0]!} />}</td>
                </tr>
              );
            })}
            {!list.length && <tr><td colSpan={6} className="muted center">No members found. {q && <Link href="/admin/members">Clear search</Link>}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
