import Link from "next/link";
import { getSettings } from "@/lib/settings";
import Brand from "@/components/Brand";
import InstallApp from "@/components/InstallApp";

export default async function Landing() {
  const s = await getSettings();
  return (
    <>
      <header className="topbar"><div className="inner"><Brand s={s} /><span className="grow" />
        <Link href="/login" className="small">Log in</Link></div></header>
      <main className="container stack">
        <section className="hero">
          <h1 className="serif" style={{ fontSize: "1.8rem" }}>{s.name}</h1>
          <p className="muted">{s.tagline}</p>
          <div className="row" style={{ marginTop: "1rem" }}>
            <Link href="/register" className="btn accent">Join the family</Link>
            <Link href="/login" className="btn ghost" style={{ color: "#fff", borderColor: "rgba(255,255,255,.4)" }}>Member login</Link>
          </div>
        </section>
        <InstallApp appName={s.shortName} />
        <section className="card">
          <h2>Service times</h2>
          {s.serviceTimes.split("\n").filter(Boolean).map((l) => <p key={l} style={{ margin: ".2rem 0" }}>{l}</p>)}
          {s.address && <p className="muted small" style={{ marginTop: ".75rem" }}>📍 {s.address}</p>}
        </section>
        {s.livestreamUrl && <section className="card row between">
          <div><h3>Watch live</h3><p className="muted small" style={{ margin: 0 }}>Join our services online</p></div>
          <a className="btn" href={s.livestreamUrl} target="_blank" rel="noopener">Watch</a></section>}
        {s.seniorPastor && <p className="center muted small">Senior Pastor: {s.seniorPastor}</p>}
      </main>
    </>
  );
}
