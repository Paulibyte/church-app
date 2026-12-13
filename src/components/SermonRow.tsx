import Link from "next/link";
import type { schema } from "@/db";
import { fmtShort, youtubeThumb } from "@/lib/format";
import Icon from "./Icon";

export default function SermonRow({ s }: { s: typeof schema.sermons.$inferSelect }) {
  const thumb = youtubeThumb(s.videoUrl);
  return (
    <Link href={`/word/sermons/${s.id}`} className="list-item">
      {thumb ? <img className="thumb" src={thumb} alt="" /> : <span className="thumb"><Icon name="mic" /></span>}
      <span className="meta"><strong>{s.title}</strong>
        <span className="muted small">{s.preacher} · {fmtShort(s.preachedOn)}{s.series ? ` · ${s.series}` : ""}</span></span>
    </Link>
  );
}
