import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePerm } from "@/lib/auth";
import { lagosToday } from "@/lib/format";
import { getSettings } from "@/lib/settings";
import ActionForm from "@/components/ActionForm";
import SubmitButton from "@/components/SubmitButton";
import { deleteSermon, saveSermon } from "../actions";

export default async function EditSermon({ params }: { params: { id: string } }) {
  await requirePerm("publishWord");
  const isNew = params.id === "new";
  const [s] = isNew ? [] : await db.select().from(schema.sermons).where(eq(schema.sermons.id, params.id));
  if (!isNew && !s) notFound();
  const st = await getSettings();
  return (
    <div className="stack">
      <Link href="/admin/sermons" className="small">← Sermons</Link>
      <h1>{isNew ? "Add sermon" : "Edit sermon"}</h1>
      <ActionForm action={saveSermon} className="card">
        <input type="hidden" name="id" value={s?.id ?? ""} /><input type="hidden" name="currentAudio" value={s?.audioUrl ?? ""} />
        <div className="grid2">
          <div className="field"><label>Title</label><input name="title" defaultValue={s?.title} required /></div>
          <div className="field"><label>Preacher</label><input name="preacher" defaultValue={s?.preacher ?? st.seniorPastor ?? ""} required /></div>
          <div className="field"><label>Date preached</label><input type="date" name="preachedOn" defaultValue={s?.preachedOn ?? lagosToday()} required /></div>
          <div className="field"><label>Series (optional)</label><input name="series" defaultValue={s?.series ?? ""} placeholder="e.g. Kingdom Wealth" /></div>
          <div className="field"><label>Scripture</label><input name="scriptureRef" defaultValue={s?.scriptureRef ?? ""} /></div>
          <div className="field"><label>YouTube / Facebook link</label><input name="videoUrl" type="url" defaultValue={s?.videoUrl ?? ""} placeholder="https://youtu.be/…" /></div>
        </div>
        <div className="field"><label>Audio (MP3/M4A, max 120MB)</label><input type="file" name="audio" accept="audio/mpeg,audio/mp4,.mp3,.m4a" />
          {s?.audioUrl && <><audio controls src={s.audioUrl} /><label className="row small" style={{ fontWeight: 400 }}><input type="checkbox" name="removeAudio" /> Remove audio</label></>}</div>
        <div className="field"><label>Summary / key points</label><textarea name="summary" rows={6} defaultValue={s?.summary ?? ""} /></div>
        <label className="row" style={{ fontWeight: 400, marginBottom: "1rem" }}><input type="checkbox" name="published" defaultChecked={s?.published ?? true} /> Visible to members</label>
        <SubmitButton className="btn" pendingText="Uploading…">Save sermon</SubmitButton>
      </ActionForm>
      {s && <form action={deleteSermon}><input type="hidden" name="id" value={s.id} /><button className="btn danger sm">Delete sermon</button></form>}
    </div>
  );
}
