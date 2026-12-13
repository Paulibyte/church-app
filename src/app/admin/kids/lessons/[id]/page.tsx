import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePerm } from "@/lib/auth";
import { lagosToday } from "@/lib/format";
import { quizToText, type QuizQ } from "@/lib/kids";
import ActionForm from "@/components/ActionForm";
import SubmitButton from "@/components/SubmitButton";
import { deleteLesson, saveLesson } from "../../actions";

const SAMPLE = `Who built the ark?\n- Moses\n* Noah\n- David\n\nHow many days did it rain?\n- 7\n* 40\n- 100`;

export default async function EditLesson({ params }: { params: { id: string } }) {
  await requirePerm("sundaySchool");
  const isNew = params.id === "new";
  const [l] = isNew ? [] : await db.select().from(schema.lessons).where(eq(schema.lessons.id, params.id));
  if (!isNew && !l) notFound();
  const classes = await db.select().from(schema.childClasses).orderBy(asc(schema.childClasses.minAge));
  return (
    <div className="stack">
      <Link href="/admin/kids" className="small">← Sunday school</Link>
      <h1>{isNew ? "New lesson" : "Edit lesson"}</h1>
      <ActionForm action={saveLesson} className="card">
        <input type="hidden" name="id" value={l?.id ?? ""} /><input type="hidden" name="currentAudio" value={l?.audioUrl ?? ""} />
        <div className="grid2">
          <div className="field"><label>Sunday (lesson date)</label><input type="date" name="lessonDate" defaultValue={l?.lessonDate ?? lagosToday()} required /></div>
          <div className="field"><label>Class</label><select name="classId" defaultValue={l?.classId ?? ""}><option value="">All classes</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.minAge}–{c.maxAge})</option>)}</select></div>
          <div className="field"><label>Title</label><input name="title" defaultValue={l?.title} placeholder="Noah Obeys God" required /></div>
          <div className="field"><label>Bible text</label><input name="bibleText" defaultValue={l?.bibleText} placeholder="Genesis 6:9-22" required /></div>
        </div>
        <div className="field"><label>Memory verse</label><input name="memoryVerse" defaultValue={l?.memoryVerse} placeholder='"Noah did everything just as God commanded him." Genesis 6:22' required /></div>
        <div className="field"><label>Bible story (simple words, blank line between paragraphs)</label><textarea name="story" rows={10} defaultValue={l?.story} required /></div>
        <div className="field"><label>What this means for me</label><textarea name="application" rows={3} defaultValue={l?.application ?? ""} /></div>
        <div className="field"><label>Activity (colouring, craft, game…)</label><textarea name="activity" rows={2} defaultValue={l?.activity ?? ""} /></div>
        <div className="grid2">
          <div className="field"><label>YouTube video (optional)</label><input name="videoUrl" type="url" defaultValue={l?.videoUrl ?? ""} /></div>
          <div className="field"><label>Audio (optional)</label><input type="file" name="audio" accept="audio/mpeg,audio/mp4,.mp3,.m4a" /></div>
        </div>
        <div className="field"><label>Quiz: one question per block, "*" marks the right answer and "-" the others</label>
          <textarea name="quiz" rows={9} defaultValue={quizToText(l?.quiz as QuizQ[] | null)} placeholder={SAMPLE} style={{ fontFamily: "monospace" }} /></div>
        <label className="row" style={{ fontWeight: 400, marginBottom: "1rem" }}><input type="checkbox" name="published" defaultChecked={l?.published ?? true} /> Published</label>
        <SubmitButton className="btn" pendingText="Saving…">Save lesson</SubmitButton>
      </ActionForm>
      {l && <form action={deleteLesson}><input type="hidden" name="id" value={l.id} /><button className="btn danger sm">Delete lesson</button></form>}
    </div>
  );
}
