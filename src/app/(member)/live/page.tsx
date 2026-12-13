import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { youtubeEmbed } from "@/lib/format";

export const metadata = { title: "Watch live" };

export default async function Live() {
  const s = await getSettings();
  const embed = youtubeEmbed(s.livestreamUrl);
  return (
    <div className="stack">
      <div className="tabs"><Link href="/word">Devotion</Link><Link href="/word/sermons">Sermons</Link><Link href="/live" className="on">Watch live</Link></div>
      {embed ? <div className="video"><iframe src={embed} title="Live service" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /></div> : null}
      <div className="card">
        <h2>Join our service online</h2>
        {s.livestreamUrl
          ? <><p className="muted">If the video doesn't play here, open it directly.</p><a className="btn" href={s.livestreamUrl} target="_blank" rel="noopener">Open live stream</a></>
          : <p className="muted">The church has not added a livestream link yet.</p>}
        <div className="section-title">Service times</div>
        {s.serviceTimes.split("\n").filter(Boolean).map((l) => <p key={l} style={{ margin: ".15rem 0" }}>{l}</p>)}
      </div>
    </div>
  );
}
