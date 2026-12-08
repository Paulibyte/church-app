import Link from "next/link";
const INFO: Record<string, [string, number, string]> = {
  word: ["Daily devotions & sermons", 2, "Read or listen to the daily devotion, watch sermons and join the live service."],
  bible: ["Holy Bible", 3, "King James Version and World English Bible, offline, with read-aloud."],
  give: ["Tithes & giving", 4, "Pay tithes, offerings and project donations by transfer, then upload your slip for confirmation."],
};
export default function ComingSoon({ module }: { module: string }) {
  const [title, stage, text] = INFO[module] ?? ["Coming soon", 0, ""];
  return (
    <div className="card center stack" style={{ marginTop: "1rem" }}>
      <span className="pill accent">Coming in Stage {stage}</span>
      <h1 className="serif">{title}</h1>
      <p className="muted">{text}</p>
      <Link href="/home" className="btn ghost">Back home</Link>
    </div>
  );
}
