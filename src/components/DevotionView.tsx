import type { schema } from "@/db";
import { fmtDate, paras } from "@/lib/format";
import ReadAloud from "./ReadAloud";

type D = typeof schema.devotions.$inferSelect;
export default function DevotionView({ d }: { d: D }) {
  const speak = [d.title, d.scriptureRef, d.scriptureText ?? "", ...paras(d.body),
    d.prayer ? "Prayer. " + d.prayer : "", d.confession ? "Confession. " + d.confession : ""].join(". ");
  return (
    <article className="card">
      <p className="muted small" style={{ margin: 0 }}>{fmtDate(d.date)}</p>
      <h1 className="serif" style={{ marginTop: ".25rem" }}>{d.title}</h1>
      {d.audioUrl ? <audio controls preload="none" src={d.audioUrl} /> : <ReadAloud text={speak} label="Listen to devotion" />}
      <div className="section-title">Scripture · {d.scriptureRef}</div>
      {d.scriptureText && <div className="scripture">{d.scriptureText}</div>}
      <div className="prose">{paras(d.body).map((p, i) => <p key={i}>{p}</p>)}</div>
      {d.prayer && <><div className="section-title">Prayer</div><p className="prose">{d.prayer}</p></>}
      {d.confession && <><div className="section-title">Confession</div><p className="prose serif"><em>{d.confession}</em></p></>}
    </article>
  );
}
