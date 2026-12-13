import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePerm } from "@/lib/auth";
import { naira } from "@/lib/format";
import { projectTotals } from "@/lib/giving";
import ActionForm from "@/components/ActionForm";
import SubmitButton from "@/components/SubmitButton";
import { saveProject } from "./actions";

export const metadata = { title: "Church projects" };
type P = typeof schema.projects.$inferSelect;

function ProjectForm({ p }: { p?: P }) {
  return (
    <ActionForm action={saveProject}>
      <input type="hidden" name="id" value={p?.id ?? ""} /><input type="hidden" name="currentImage" value={p?.imageUrl ?? ""} />
      <div className="grid2">
        <div className="field"><label>Project title</label><input name="title" defaultValue={p?.title} placeholder="e.g. New Church Auditorium" required /></div>
        <div className="field"><label>Target amount (₦)</label><input name="targetAmount" defaultValue={p ? Number(p.targetAmount) : ""} inputMode="decimal" required /></div>
        <div className="field"><label>Target date (optional)</label><input type="date" name="deadline" defaultValue={p?.deadline ?? ""} /></div>
        <div className="field"><label>Status</label><select name="status" defaultValue={p?.status ?? "ACTIVE"}>
          <option value="ACTIVE">Active: accepting donations</option><option value="COMPLETED">Completed</option><option value="PAUSED">Paused (hidden)</option></select></div>
      </div>
      <div className="field"><label>Description</label><textarea name="description" rows={3} defaultValue={p?.description} required /></div>
      <div className="field"><label>Photo (optional)</label><input type="file" name="image" accept="image/*" /></div>
      <SubmitButton className="btn sm" pendingText="Saving…">{p ? "Update project" : "Create project"}</SubmitButton>
    </ActionForm>
  );
}

export default async function Projects() {
  await requirePerm("confirmPayments");
  const [list, totals] = await Promise.all([db.select().from(schema.projects).orderBy(desc(schema.projects.createdAt)), projectTotals()]);
  return (
    <div className="stack">
      <h1>Church projects</h1>
      <details className="card" open={!list.length}><summary><strong>+ New project</strong></summary><div style={{ marginTop: "1rem" }}><ProjectForm /></div></details>
      {list.map((p) => {
        const t = totals.get(p.id)?.total ?? 0, pct = Math.min(100, Math.round((t / Number(p.targetAmount)) * 100));
        return (
          <details key={p.id} className="card">
            <summary className="row between" style={{ cursor: "pointer" }}><strong>{p.title}</strong>
              <span className="small">{naira(t)} / {naira(p.targetAmount)} ({pct}%) · <span className="pill">{p.status.toLowerCase()}</span></span></summary>
            <div className="progress" style={{ margin: ".75rem 0" }}><span style={{ width: `${pct}%` }} /></div>
            <ProjectForm p={p} />
          </details>
        );
      })}
    </div>
  );
}
