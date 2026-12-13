import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePerm } from "@/lib/auth";
import { lagosToday } from "@/lib/format";
import ActionForm from "@/components/ActionForm";
import SubmitButton from "@/components/SubmitButton";
import { deleteDevotion, saveDevotion } from "../actions";

export default async function EditDevotion({ params }: { params: { id: string } }) {
  await requirePerm("publishWord");
  const isNew = params.id === "new";
  const [d] = isNew ? [] : await db.select().from(schema.devotions).where(eq(schema.devotions.id, params.id));
  if (!isNew && !d) notFound();
  return (
    <div className="stack">
      <Link href="/admin/devotions" className="small">← Devotions</Link>
      <h1>{isNew ? "New devotion" : "Edit devotion"}</h1>
      <ActionForm action={saveDevotion} className="card">
        <input type="hidden" name="id" value={d?.id ?? ""} />
        <input type="hidden" name="currentAudio" value={d?.audioUrl ?? ""} />
        <div className="grid2">
          <div className="field"><label>Date</label><input type="date" name="date" defaultValue={d?.date ?? lagosToday()} required /></div>
          <div className="field"><label>Title</label><input name="title" defaultValue={d?.title} placeholder="e.g. Faith That Moves Mountains" required /></div>
          <div className="field"><label>Scripture reference</label><input name="scriptureRef" defaultValue={d?.scriptureRef} placeholder="Mark 11:22-24" required /></div>
          <div className="field"><label>Fill scripture text from</label><select name="version" defaultValue="KJV"><option value="KJV">KJV</option><option value="WEB">WEB</option></select></div>
        </div>
        <div className="field"><label>Scripture text <span className="muted">(leave empty to fill it in automatically from the Bible)</span></label>
          <textarea name="scriptureText" rows={3} defaultValue={d?.scriptureText ?? ""} /></div>
        <div className="field"><label>Message</label><textarea name="body" rows={12} defaultValue={d?.body} placeholder="Leave a blank line between paragraphs" required /></div>
        <div className="field"><label>Prayer</label><textarea name="prayer" rows={3} defaultValue={d?.prayer ?? ""} /></div>
        <div className="field"><label>Confession / declaration</label><textarea name="confession" rows={2} defaultValue={d?.confession ?? ""} /></div>
        <div className="field"><label>Audio recording (optional MP3/M4A, max 40MB). Without audio, members can listen with read-aloud.</label>
          <input type="file" name="audio" accept="audio/mpeg,audio/mp4,.mp3,.m4a" />
          {d?.audioUrl && <><audio controls src={d.audioUrl} /><label className="row small" style={{ fontWeight: 400 }}><input type="checkbox" name="removeAudio" /> Remove audio</label></>}</div>
        <label className="row" style={{ fontWeight: 400, marginBottom: "1rem" }}><input type="checkbox" name="published" defaultChecked={d?.published ?? true} /> Published (untick to keep as draft)</label>
        <SubmitButton className="btn" pendingText="Saving…">Save devotion</SubmitButton>
      </ActionForm>
      {d && <form action={deleteDevotion}><input type="hidden" name="id" value={d.id} /><button className="btn danger sm">Delete this devotion</button></form>}
    </div>
  );
}
