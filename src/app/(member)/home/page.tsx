import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import ModuleTiles from "@/components/ModuleTiles";

function greeting() {
  const h = Number(new Intl.DateTimeFormat("en-NG", { hour: "numeric", hour12: false, timeZone: "Africa/Lagos" }).format(new Date()));
  return h < 12 ? "Good morning" : h < 16 ? "Good afternoon" : "Good evening";
}

export default async function Home({ searchParams }: { searchParams: { e?: string } }) {
  const [u, s] = await Promise.all([requireUser(), getSettings()]);
  const today = new Intl.DateTimeFormat("en-NG", { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Lagos" }).format(new Date());
  return (
    <div className="stack">
      {searchParams.e === "forbidden" && <div className="alert bad">You don't have access to that page.</div>}
      <section className="hero">
        <p className="muted small" style={{ margin: 0 }}>{today}</p>
        <h1 className="serif">{greeting()}, {u.fullName.split(" ")[0]}</h1>
        <p className="muted" style={{ margin: 0 }}>Welcome to {s.name}.</p>
      </section>

      <section className="card">
        <div className="row between"><h2 style={{ margin: 0 }}>Today's devotion</h2><span className="pill accent">Stage 2</span></div>
        <p className="muted small" style={{ marginTop: ".5rem" }}>The pastor's daily devotion will appear here every morning.</p>
      </section>

      <ModuleTiles />

      <section className="card">
        <h2>Service times</h2>
        {s.serviceTimes.split("\n").filter(Boolean).map((l) => <p key={l} style={{ margin: ".2rem 0" }}>{l}</p>)}
      </section>
    </div>
  );
}
